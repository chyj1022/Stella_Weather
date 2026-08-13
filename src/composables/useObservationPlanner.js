import { computed, onMounted, ref } from 'vue'
import { Body, Illumination } from 'astronomy-engine'
import { getOpenMeteoPlannerForecast } from '@/api/openMeteoApi'
import { cityObservatoryCatalog } from '@/data/observatories'

const PLANNER_FORECAST_DAYS = 16
const PLANNER_LOCATION_BATCH_SIZE = 8
const PLANNER_RANKING_SIZE = 7

function getDistinctCityCandidates(candidates) {
  const cityNames = new Set()

  return candidates.filter(({ city }) => {
    if (cityNames.has(city.name)) return false
    cityNames.add(city.name)
    return true
  })
}

function chunkCities(cities, size = PLANNER_LOCATION_BATCH_SIZE) {
  return Array.from(
    { length: Math.ceil(cities.length / size) },
    (_, index) => cities.slice(index * size, (index + 1) * size),
  )
}

export function useObservationPlanner({ weatherStore }) {
  const plannerMode = ref('date')
  const plannerDate = ref(new Date().toLocaleDateString('en-CA'))
  const plannerCityId = ref('city_01')
  const plannerLoading = ref(false)
  const plannerResult = ref(null)
  const plannerError = ref('')

function getWeatherCondition(code) {
  if (code === 0) return { label: '맑음', icon: '☀︎' }
  if (code <= 3) return { label: code === 1 ? '대체로 맑음' : '구름', icon: '◒' }
  if (code <= 48) return { label: '안개', icon: '≋' }
  if (code <= 57) return { label: '이슬비', icon: '☂' }
  if (code <= 67) return { label: '비', icon: '☂' }
  if (code <= 77) return { label: '눈', icon: '❄' }
  if (code <= 82) return { label: '소나기', icon: '☔' }
  if (code <= 86) return { label: '눈 소나기', icon: '❄' }
  return { label: '뇌우', icon: 'ϟ' }
}

function clampScore(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value))
}

function getObservationScore({ cloud = 100, precipitation = 100, visibility = 0, wind = 35, humidity = 100, moon = 50 }) {
  const breakdown = {
    cloud: clampScore(1 - cloud / 100, 0, 1) * 45,
    precipitation: clampScore(1 - precipitation / 100, 0, 1) * 20,
    visibility: clampScore(visibility / 20000, 0, 1) * 15,
    wind: clampScore(1 - wind / 35, 0, 1) * 10,
    humidity: clampScore(1 - Math.max(0, humidity - 60) / 40, 0, 1) * 5,
    moon: clampScore(1 - moon / 100, 0, 1) * 5,
  }
  return {
    score: Math.round(Object.values(breakdown).reduce((sum, value) => sum + value, 0)),
    breakdown: Object.fromEntries(Object.entries(breakdown).map(([key, value]) => [key, Math.round(value)])),
  }
}

function getObservationGrade(score) {
  if (score >= 90) return { label: '관측 추천', tone: 'excellent' }
  if (score >= 80) return { label: '조건 양호', tone: 'good' }
  if (score >= 65) return { label: '관측 가능', tone: 'fair' }
  return { label: '관측 비추천', tone: 'poor' }
}

function getMoonIllumination(date) {
  return Math.round(Illumination(Body.Moon, date).phase_fraction * 100)
}

function buildForecastPresentation(weatherData) {
  const hourly = weatherData.hourly
  const daily = weatherData.daily
  if (!hourly?.time || !daily?.time) return { hourly: [], daily: [], best: null }

  const hourlyItems = hourly.time.map((time, index) => {
    const date = new Date(time)
    const result = getObservationScore({
      cloud: hourly.cloud_cover?.[index] ?? 100,
      precipitation: hourly.precipitation_probability?.[index] ?? 100,
      visibility: hourly.visibility?.[index] ?? 0,
      wind: hourly.wind_speed_10m?.[index] ?? 35,
      humidity: hourly.relative_humidity_2m?.[index] ?? 100,
      moon: getMoonIllumination(date),
    })
    return {
      time,
      date,
      hour: `${String(date.getHours()).padStart(2, '0')}시`,
      dateKey: time.slice(0, 10),
      isNight: hourly.is_day?.[index] === 0,
      temperature: Math.round(hourly.temperature_2m?.[index] ?? 0),
      cloud: Math.round(hourly.cloud_cover?.[index] ?? 0),
      rain: Math.round(hourly.precipitation_probability?.[index] ?? 0),
      visibility: Math.round((hourly.visibility?.[index] ?? 0) / 1000),
      wind: Math.round(hourly.wind_speed_10m?.[index] ?? 0),
      condition: getWeatherCondition(hourly.weather_code?.[index] ?? 0),
      ...result,
      grade: getObservationGrade(result.score),
    }
  })

  const now = Date.now()
  const futureHours = hourlyItems.filter((item) => item.date.getTime() >= now - 3600000).slice(0, 24)
  const futureNight = hourlyItems.filter((item) => item.isNight && item.date.getTime() >= now - 3600000)
  const chartItems = futureHours.filter((_, index) => index % 2 === 0).slice(0, 12)
  const temperatures = chartItems.map((item) => item.temperature)
  const minTemperature = Math.min(...temperatures)
  const maxTemperature = Math.max(...temperatures)
  const temperatureRange = Math.max(maxTemperature - minTemperature, 1)
  const chart = chartItems.map((item, index) => ({
    ...item,
    x: chartItems.length <= 1 ? 50 : 4 + (index / (chartItems.length - 1)) * 92,
    y: 88 - ((item.temperature - minTemperature) / temperatureRange) * 66,
  }))

  const dailyItems = daily.time.map((dateKey, index) => {
    const nightHours = hourlyItems.filter((item) => item.dateKey === dateKey && item.isNight)
    const bestHour = [...nightHours].sort((a, b) => b.score - a.score)[0]
    const date = new Date(`${dateKey}T12:00:00`)
    const score = bestHour?.score ?? 0
    return {
      dateKey,
      weekday: new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(date),
      dateLabel: `${date.getMonth() + 1}.${date.getDate()}`,
      condition: getWeatherCondition(daily.weather_code?.[index] ?? 0),
      max: Math.round(daily.temperature_2m_max?.[index] ?? 0),
      min: Math.round(daily.temperature_2m_min?.[index] ?? 0),
      rain: Math.round(daily.precipitation_probability_max?.[index] ?? 0),
      bestHour: bestHour?.hour ?? '—',
      score,
      grade: getObservationGrade(score),
    }
  })

  return {
    hourly: chart,
    daily: dailyItems,
    best: [...futureNight].sort((a, b) => b.score - a.score)[0] ?? null,
  }
}

const plannerDateMin = computed(() => new Date().toLocaleDateString('en-CA'))
const plannerDateMax = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + PLANNER_FORECAST_DAYS - 1)
  return date.toLocaleDateString('en-CA')
})

function getPlannerFields() {
  return {
    hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,cloud_cover,visibility,wind_speed_10m,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
  }
}

function buildPlannerCandidate(city, forecast) {
  if (!forecast.best) return null
  return {
    city,
    best: forecast.best,
    daily: forecast.daily,
    observatory: cityObservatoryCatalog[city.id] ?? null,
  }
}

function getFallbackHour(city) {
  const sunset = weatherStore.sunTimesByCity[city.id]?.sunset ?? '20:00'
  const [hour, minute] = sunset.split(':').map(Number)
  const observationHour = (hour + (minute >= 30 ? 2 : 1)) % 24
  return `${String(observationHour).padStart(2, '0')}시`
}

function buildFallbackBest(city, dateKey, scoreOffset = 0) {
  const observationDate = new Date(`${dateKey}T21:00:00`)
  const moonPenalty = Math.round(getMoonIllumination(observationDate) * 0.12)
  const score = clampScore(city.skyScore - moonPenalty - scoreOffset)
  return {
    dateKey,
    hour: getFallbackHour(city),
    score,
    grade: getObservationGrade(score),
    cloud: null,
    rain: city.rain,
    visibility: Number.parseFloat(city.visibility) || 0,
    wind: null,
    moon: getMoonIllumination(observationDate),
  }
}

function buildPlannerFallback() {
  if (plannerMode.value === 'date') {
    const candidates = getDistinctCityCandidates(weatherStore.weatherList
      .filter((city) => city.id.startsWith('city_'))
      .sort((a, b) => b.skyScore - a.skyScore)
      .map((city) => ({
        city,
        best: buildFallbackBest(city, plannerDate.value),
        observatory: cityObservatoryCatalog[city.id] ?? null,
      })))
    return {
      mode: 'date',
      fallback: true,
      source: '로컬 기본 관측 데이터',
      title: `${plannerDate.value} 기본 데이터 임시 추천`,
      candidate: candidates[0],
      alternatives: candidates.slice(1, PLANNER_RANKING_SIZE),
    }
  }

  const city = weatherStore.weatherList.find((item) => item.id === plannerCityId.value) ?? weatherStore.weatherList[0]
  const start = new Date(`${plannerDateMin.value}T12:00:00`)
  const dates = Array.from({ length: PLANNER_FORECAST_DAYS }, (_, index) => {
    const date = new Date(start)
    date.setDate(date.getDate() + index)
    return date.toLocaleDateString('en-CA')
  })
  const fallbackDays = dates.map((dateKey) => ({
    city,
    best: buildFallbackBest(city, dateKey),
    observatory: cityObservatoryCatalog[city.id] ?? null,
  }))
  return {
    mode: 'location',
    fallback: true,
    source: '로컬 기본 관측 데이터 + 달 밝기 계산',
    title: `${city.name} 기본 데이터 임시 추천`,
    candidate: {
      city,
      best: fallbackDays[0].best,
      observatory: cityObservatoryCatalog[city.id] ?? null,
    },
    alternatives: fallbackDays.slice(1, 6),
  }
}

async function runObservationPlanner() {
  plannerLoading.value = true
  plannerError.value = ''
  const fields = getPlannerFields()

  try {
    if (plannerMode.value === 'date') {
      const cities = weatherStore.weatherList.filter((city) => city.id.startsWith('city_'))
      const batches = chunkCities(cities)
      const settledBatches = await Promise.allSettled(batches.map((batch) => (
        getOpenMeteoPlannerForecast({
          latitude: batch.map((city) => city.lat).join(','),
          longitude: batch.map((city) => city.lng).join(','),
          hourly: fields.hourly,
          daily: fields.daily,
          timezone: 'Asia/Seoul',
          start_date: plannerDate.value,
          end_date: plannerDate.value,
        })
      )))
      const rawCandidates = settledBatches.flatMap((settledBatch, batchIndex) => {
        if (settledBatch.status !== 'fulfilled') return []

        const batch = batches[batchIndex]
        const responses = Array.isArray(settledBatch.value)
          ? settledBatch.value
          : [settledBatch.value]

        return batch.map((city, cityIndex) => buildPlannerCandidate(
          city,
          buildForecastPresentation(responses[cityIndex] ?? {}),
        ))
      })
      const candidates = getDistinctCityCandidates(rawCandidates
        .filter(Boolean)
        .sort((a, b) => b.best.score - a.best.score))
      if (!candidates.length) throw new Error('No nighttime forecast')
      const failedBatchCount = settledBatches.filter((batch) => batch.status === 'rejected').length
      if (failedBatchCount > 0) {
        plannerError.value = `일부 지역 예보 ${failedBatchCount}개 묶음이 지연되어 응답한 지역만 비교했습니다.`
      }
      plannerResult.value = {
        mode: 'date',
        source: 'Open-Meteo 시간별 예보',
        title: `${plannerDate.value} 가장 좋은 관측 장소`,
        candidate: candidates[0],
        alternatives: candidates.slice(1, PLANNER_RANKING_SIZE),
      }
      return
    }

    const city = weatherStore.weatherList.find((item) => item.id === plannerCityId.value)
    if (!city) throw new Error('City not found')
    const payload = await getOpenMeteoPlannerForecast({
      latitude: String(city.lat),
      longitude: String(city.lng),
      hourly: fields.hourly,
      daily: fields.daily,
      timezone: 'auto',
      forecast_days: String(PLANNER_FORECAST_DAYS),
    })
    const forecast = buildForecastPresentation(payload)
    const candidate = buildPlannerCandidate(city, forecast)
    if (!candidate) throw new Error('No nighttime forecast')
    plannerResult.value = {
      mode: 'location',
      source: 'Open-Meteo 16일 시간별 예보',
      title: `${city.name}의 다음 ${PLANNER_FORECAST_DAYS}일 최적 관측 시간`,
      candidate,
      alternatives: forecast.daily
        .filter((day) => day.score && day.dateKey !== candidate.best.dateKey)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map((day) => ({ city, best: { ...day, hour: day.bestHour }, observatory: candidate.observatory })),
    }
  } catch {
    plannerResult.value = buildPlannerFallback()
    plannerError.value = '실시간 예보 연결이 지연되어 프로젝트에 저장된 기본 관측 데이터로 임시 추천했습니다.'
  } finally {
    plannerLoading.value = false
  }
}


  onMounted(() => {
    void runObservationPlanner()
  })

  return {
    plannerMode,
    plannerDate,
    plannerCityId,
    plannerLoading,
    plannerResult,
    plannerError,
    plannerDateMin,
    plannerDateMax,
    runObservationPlanner,
  }
}
