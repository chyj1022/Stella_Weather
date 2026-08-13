import { defineStore } from 'pinia'
import { createWeatherCities } from '@/data/cities'
import { getCurrentWeather, getOpenWeatherDetail } from '@/api/openWeatherApi'
import { getOpenMeteoDetail, getOpenMeteoForecast } from '@/api/openMeteoApi'
import {
  createMockWeatherDetail,
  mapOpenMeteoCurrent,
  mapOpenWeatherCurrent,
  normalizeOpenMeteoDetail,
  normalizeOpenWeatherDetail,
} from '@/utils/weatherMappers'
import { useUserSettingsStore } from '@/stores/userSettingsStore'

const DETAIL_CACHE_TTL = 10 * 60 * 1000
const CURRENT_REFRESH_BATCH_SIZE = 4

function createTodayLabel() {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date())
}

function formatClock(hours) {
  const normalized = (hours + 24) % 24
  const hour = Math.floor(normalized)
  const minute = Math.round((normalized - hour) * 60)
  const adjustedHour = minute === 60 ? (hour + 1) % 24 : hour
  const adjustedMinute = minute === 60 ? 0 : minute
  return `${String(adjustedHour).padStart(2, '0')}:${String(adjustedMinute).padStart(2, '0')}`
}

function formatDuration(hours) {
  const totalMinutes = Math.round(hours * 60)
  return `${Math.floor(totalMinutes / 60)}시간 ${totalMinutes % 60}분`
}

function getSunInfo(city, date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((date - start) / 86_400_000)
  const latitude = (city.lat * Math.PI) / 180
  const declination = (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365)
  const solarAltitude = (-0.833 * Math.PI) / 180
  const cosine = (Math.sin(solarAltitude) - Math.sin(latitude) * Math.sin(declination))
    / (Math.cos(latitude) * Math.cos(declination))
  const hourAngle = Math.acos(Math.min(1, Math.max(-1, cosine)))
  const daylightHours = (24 * hourAngle) / Math.PI
  const solarNoon = 12 + (city.utcOffsetHours ?? 9) - city.lng / 15

  return {
    sunrise: formatClock(solarNoon - daylightHours / 2),
    sunset: formatClock(solarNoon + daylightHours / 2),
    day: formatDuration(daylightHours),
    night: formatDuration(24 - daylightHours),
    daylightPercent: Math.round((daylightHours / 24) * 100),
  }
}

function getErrorSummary(error) {
  if (error?.code === 'OPENWEATHER_API_KEY_MISSING') {
    return 'OpenWeatherMap API 키가 없어 보조 API로 전환했습니다.'
  }

  const status = error?.response?.status
  if (status === 401) return 'OpenWeatherMap API 키를 확인해 주세요.'
  if (status === 429) return '날씨 API 요청 한도를 초과했습니다.'
  if (status) return `날씨 API 요청에 실패했습니다. (${status})`
  if (error?.code === 'ECONNABORTED') return '날씨 API 응답 시간이 초과되었습니다.'
  return '날씨 서버에 연결할 수 없습니다.'
}

function resolveCity(weatherList, cityOrId) {
  if (typeof cityOrId === 'string') {
    return weatherList.find((city) => city.id === cityOrId) ?? null
  }

  if (cityOrId?.id) {
    return weatherList.find((city) => city.id === cityOrId.id) ?? cityOrId
  }

  return null
}

function isFreshDetail(detail) {
  if (!detail?.isComplete || !detail.fetchedAt) {
    return false
  }

  return Date.now() - new Date(detail.fetchedAt).getTime() < DETAIL_CACHE_TTL
}

function hasFreshCurrent(detail) {
  if (!detail?.current || !detail.fetchedAt) return false
  return Date.now() - new Date(detail.fetchedAt).getTime() < DETAIL_CACHE_TTL
}

function createInitialState() {
  const weatherList = createWeatherCities()
  const userSettingsStore = useUserSettingsStore()
  const validCityIds = weatherList.map((city) => city.id)
  userSettingsStore.ensureValidDefaultCity(validCityIds)
  const preferredCityId = userSettingsStore.defaultCityId
  const initialCity = weatherList.find((city) => city.id === preferredCityId) ?? weatherList[0]

  return {
    weatherList,
    selectedCityId: initialCity.id,
    detailMessage: `${initialCity.name}의 밤하늘을 선택했어요.`,
    todayLabel: createTodayLabel(),
    observationTime: new Date().toISOString(),
    loading: false,
    error: null,
    detailByCityId: {},
    sourceByCityId: {},
    lastUpdatedAt: null,
    _pendingRequestCount: 0,
    _requestSequence: 0,
    _latestRequestByKey: {},
  }
}

export const useWeatherStore = defineStore('weather', {
  state: createInitialState,

  getters: {
    selectedCity: (state) => state.weatherList.find((city) => city.id === state.selectedCityId)
      ?? state.weatherList[0],

    selectedDetail: (state) => state.detailByCityId[state.selectedCityId] ?? null,

    sunTimesByCity: (state) => Object.fromEntries(
      state.weatherList.map((city) => [city.id, getSunInfo(city)]),
    ),

    sunInfo() {
      return this.sunTimesByCity[this.selectedCityId] ?? getSunInfo(this.selectedCity)
    },

    stellariumUrl() {
      const date = encodeURIComponent(this.observationTime)
      return `https://stellarium-web.org/?date=${date}&lat=${this.selectedCity.lat}&lng=${this.selectedCity.lng}`
    },
  },

  actions: {
    async initialize(options = {}) {
      const cachedDetail = this.detailByCityId[this.selectedCityId]
      if (!options.force && hasFreshCurrent(cachedDetail)) return cachedDetail.current
      return this.fetchCurrent(this.selectedCityId)
    },

    async initializeAllCurrent(options = {}) {
      const cities = this.weatherList.filter((city) => city.id.startsWith('city_'))
      const pendingCities = options.force
        ? cities
        : cities.filter((city) => !hasFreshCurrent(this.detailByCityId[city.id]))
      const results = []

      // OpenWeather 호출 한도와 브라우저 연결 수를 고려해 네 도시씩 갱신합니다.
      for (let index = 0; index < pendingCities.length; index += CURRENT_REFRESH_BATCH_SIZE) {
        const batch = pendingCities.slice(index, index + CURRENT_REFRESH_BATCH_SIZE)
        const settled = await Promise.allSettled(batch.map((city) => this.fetchCurrent(city)))
        results.push(...settled)
      }

      return results
    },

    selectCity(cityOrId) {
      const city = resolveCity(this.weatherList, cityOrId)

      if (!city) {
        this.error = '선택한 도시를 찾을 수 없습니다.'
        return null
      }

      if (!this.weatherList.some((item) => item.id === city.id)) {
        this.weatherList.push({ ...city })
      }

      this.selectedCityId = city.id
      this.detailMessage = `${city.name}의 밤하늘을 선택했어요.`
      this.error = null
      return city
    },

    setObservationTime(dateLike) {
      const date = new Date(dateLike)
      if (!Number.isNaN(date.getTime())) {
        this.observationTime = date.toISOString()
      }
    },

    clearError() {
      this.error = null
    },

    invalidateCityDetail(cityId = this.selectedCityId) {
      const nextCache = { ...this.detailByCityId }
      delete nextCache[cityId]
      this.detailByCityId = nextCache
    },

    _beginRequest(requestKey) {
      const requestId = ++this._requestSequence
      this._latestRequestByKey = {
        ...this._latestRequestByKey,
        [requestKey]: requestId,
      }
      this._pendingRequestCount += 1
      this.loading = true
      this.error = null
      return requestId
    },

    _isLatestRequest(requestKey, requestId) {
      return this._latestRequestByKey[requestKey] === requestId
    },

    _endRequest() {
      this._pendingRequestCount = Math.max(0, this._pendingRequestCount - 1)
      this.loading = this._pendingRequestCount > 0
    },

    _patchCity(cityId, patch, source) {
      const index = this.weatherList.findIndex((city) => city.id === cityId)
      if (index < 0) return null

      const definedPatch = Object.fromEntries(
        Object.entries(patch ?? {}).filter(([, value]) => value !== undefined && value !== null),
      )
      this.weatherList[index] = { ...this.weatherList[index], ...definedPatch }
      this.sourceByCityId = { ...this.sourceByCityId, [cityId]: source }
      return this.weatherList[index]
    },

    async fetchCurrent(cityOrId = this.selectedCityId) {
      const city = resolveCity(this.weatherList, cityOrId)
      if (!city) {
        this.error = '날씨를 조회할 도시를 찾을 수 없습니다.'
        return null
      }

      const requestKey = `current:${city.id}`
      const requestId = this._beginRequest(requestKey)

      try {
        let current
        let source = 'openweathermap'
        let warning = ''

        try {
          const payload = await getCurrentWeather(city)
          current = mapOpenWeatherCurrent(payload, city)
        } catch (openWeatherError) {
          warning = getErrorSummary(openWeatherError)

          try {
            const payload = await getOpenMeteoForecast(city)
            current = mapOpenMeteoCurrent(payload, city)
            source = 'open-meteo'
          } catch (openMeteoError) {
            current = createMockWeatherDetail(city, warning).current
            source = 'mock'
            warning = `${warning} ${getErrorSummary(openMeteoError)}`.trim()
          }
        }

        if (!this._isLatestRequest(requestKey, requestId)) {
          return this.weatherList.find((item) => item.id === city.id) ?? null
        }

        const updatedCity = this._patchCity(city.id, current, source)
        const existingDetail = this.detailByCityId[city.id]
        this.detailByCityId = {
          ...this.detailByCityId,
          [city.id]: {
            ...existingDetail,
            cityId: city.id,
            cityName: city.name,
            source,
            fetchedAt: new Date().toISOString(),
            isComplete: Boolean(existingDetail?.isComplete),
            isFallback: source !== 'openweathermap',
            warning,
            current,
          },
        }
        this.lastUpdatedAt = new Date().toISOString()

        if (source === 'mock') {
          this.error = '실시간 날씨를 불러오지 못해 기본 데이터를 표시합니다.'
        }

        return updatedCity
      } catch (error) {
        this.error = getErrorSummary(error)
        return null
      } finally {
        this._endRequest()
      }
    },

    async fetchCityDetail(cityOrId = this.selectedCityId, options = {}) {
      const city = resolveCity(this.weatherList, cityOrId)
      if (!city) {
        this.error = '상세 날씨를 조회할 도시를 찾을 수 없습니다.'
        return null
      }

      const cachedDetail = this.detailByCityId[city.id]
      if (!options.force && isFreshDetail(cachedDetail)) {
        return cachedDetail
      }

      const requestKey = `detail:${city.id}`
      const requestId = this._beginRequest(requestKey)

      try {
        let detail

        try {
          const payload = await getOpenWeatherDetail(city)
          detail = normalizeOpenWeatherDetail(payload, city)
        } catch (openWeatherError) {
          const warning = getErrorSummary(openWeatherError)

          try {
            const payload = await getOpenMeteoDetail(city)
            detail = normalizeOpenMeteoDetail(payload, city, warning)
          } catch (openMeteoError) {
            detail = createMockWeatherDetail(
              city,
              `${warning} ${getErrorSummary(openMeteoError)}`.trim(),
            )
          }
        }

        if (!this._isLatestRequest(requestKey, requestId)) {
          return this.detailByCityId[city.id] ?? detail
        }

        const completeDetail = { ...detail, isComplete: true }
        this.detailByCityId = {
          ...this.detailByCityId,
          [city.id]: completeDetail,
        }
        this._patchCity(city.id, detail.current, detail.source)
        this.lastUpdatedAt = detail.fetchedAt

        if (detail.source === 'mock') {
          this.error = '외부 API에 연결하지 못해 과제용 기본 데이터를 표시합니다.'
        }

        return completeDetail
      } catch (error) {
        this.error = getErrorSummary(error)
        return null
      } finally {
        this._endRequest()
      }
    },

    async refresh(cityOrId = this.selectedCityId) {
      const city = resolveCity(this.weatherList, cityOrId)
      if (!city) {
        this.error = '새로고침할 도시를 찾을 수 없습니다.'
        return null
      }

      this.invalidateCityDetail(city.id)
      return this.fetchCityDetail(city, { force: true })
    },
  },
})
