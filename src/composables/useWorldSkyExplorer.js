import { computed, onBeforeUnmount, ref, watchEffect } from 'vue'
import {
  Body,
  EquatorFromVector,
  GeoVector,
  RotateVector,
  Rotation_EQJ_EQD,
  SiderealTime,
} from 'astronomy-engine'
import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-50m.json'
import countryMetadata from '@/data/countries'
import { getOpenMeteoDetail, searchOpenMeteoLocations } from '@/api/openMeteoApi'
import {
  cityObservatoryCatalog,
  countryObservatoryCatalog,
  observatoryPrograms,
  observatoryProgramTypes,
} from '@/data/observatories'

const WORLD_MAP_WIDTH = 500
const WORLD_MAP_HEIGHT = 500
const KOREA_GLOBE_ROTATION = [-127.5, -36, 0]
const worldFeatureCollection = feature(worldAtlas, worldAtlas.objects.countries)
const countryMetadataById = new Map(countryMetadata.map((country) => [country.ccn3, country]))
const worldCountries = worldFeatureCollection.features
  .filter((country) => {
    const countryId = Number.isFinite(Number(country.id))
      ? String(country.id).padStart(3, '0')
      : null
    return country.properties.name !== 'Antarctica'
      && countryId
      && countryMetadataById.has(countryId)
  })
  .map((country) => ({
    id: String(country.id).padStart(3, '0'),
    name: country.properties.name,
    feature: country,
  }))

const majorCountryShortcuts = [
  { id: '410', code: 'KR', name: '한국', capital: '서울', region: '동아시아' },
  { id: '840', code: 'US', name: '미국', capital: '워싱턴 D.C.', region: '북아메리카' },
  { id: '392', code: 'JP', name: '일본', capital: '도쿄', region: '동아시아' },
  { id: '156', code: 'CN', name: '중국', capital: '베이징', region: '동아시아' },
  { id: '826', code: 'GB', name: '영국', capital: '런던', region: '유럽' },
  { id: '250', code: 'FR', name: '프랑스', capital: '파리', region: '유럽' },
  { id: '036', code: 'AU', name: '호주', capital: '캔버라', region: '오세아니아' },
  { id: '356', code: 'IN', name: '인도', capital: '뉴델리', region: '남아시아' },
]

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

function getAirQualityLabel(pm25) {
  if (pm25 <= 10) return '좋음'
  if (pm25 <= 20) return '보통'
  if (pm25 <= 25) return '약간 나쁨'
  if (pm25 <= 50) return '나쁨'
  return '매우 나쁨'
}

export function useWorldSkyExplorer({ astronomyStore, weatherStore }) {
const mapSearchQuery = ref('')
const mapSearchFocused = ref(false)
const mapSearchFeedback = ref('')
const hoveredMapCityId = ref(null)
const hoveredCountryId = ref(null)
const selectedCountryId = ref(null)
const worldCityLoading = ref(false)
const worldCityLoadingCountryId = ref(null)
const globeRotation = ref([...KOREA_GLOBE_ROTATION])
const globeZoom = ref(1)
const globeDragging = ref(false)
const globeMoved = ref(false)
const globePointer = ref({ x: 0, y: 0, rotation: [...KOREA_GLOBE_ROTATION] })
  let globeAnimationFrame
  let worldCityRequestId = 0

function getCountryLabel(countryId) {
  const metadata = countryMetadataById.get(String(countryId).padStart(3, '0'))
  return metadata?.translations?.kor?.common ?? metadata?.name?.common ?? '국가 정보 없음'
}

const selectedCountryMetadata = computed(() => (
  selectedCountryId.value ? countryMetadataById.get(selectedCountryId.value) : null
))

const selectedObservatory = computed(() => {
  const cityObservatory = cityObservatoryCatalog[weatherStore.selectedCityId]
  if (cityObservatory) return cityObservatory

  const countryObservatory = countryObservatoryCatalog[selectedCountryMetadata.value?.cca3]
  if (countryObservatory) return countryObservatory

  return {
    name: '대표 공개 천문대 정보 준비 중',
    address: `${weatherStore.selectedCity.area} 인근 시설은 방문 전 운영 정보를 확인해 주세요.`,
    programs: observatoryPrograms(false, false, false),
    pending: true,
  }
})

const globeProjection = computed(() => geoOrthographic()
  .translate([WORLD_MAP_WIDTH / 2, WORLD_MAP_HEIGHT / 2])
  .scale(215 * globeZoom.value)
  .clipAngle(90)
  .precision(0.35)
  .rotate(globeRotation.value))

const globePathGenerator = computed(() => geoPath(globeProjection.value))
const globeSpherePath = computed(() => globePathGenerator.value({ type: 'Sphere' }))
const globeGraticulePath = computed(() => globePathGenerator.value(geoGraticule10()))
const globeCountries = computed(() => worldCountries
  .map((country) => ({ ...country, path: globePathGenerator.value(country.feature) }))
  .filter((country) => country.path))

function getBodyGroundPoint(body, id, label, symbol) {
  const equatorOfDateVector = RotateVector(
    Rotation_EQJ_EQD(astronomyStore.currentTime),
    GeoVector(body, astronomyStore.currentTime, true),
  )
  const equatorial = EquatorFromVector(equatorOfDateVector)
  const longitude = ((((equatorial.ra - SiderealTime(astronomyStore.currentTime)) * 15) + 540) % 360) - 180
  const latitude = equatorial.dec
  const [mapX, mapY] = globeProjection.value([longitude, latitude])
  const globeCenter = [-globeRotation.value[0], -globeRotation.value[1]]

  return {
    id,
    label,
    symbol,
    longitude,
    latitude,
    mapX,
    mapY,
    visible: geoDistance([longitude, latitude], globeCenter) < Math.PI / 2,
  }
}

const globeBodyMarkers = computed(() => [
  getBodyGroundPoint(Body.Sun, 'sun', '태양', '☀'),
  getBodyGroundPoint(Body.Moon, 'moon', '달', '◐'),
])

function projectWorldCity(city) {
  const [mapX, mapY] = globeProjection.value([city.lng, city.lat])
  const globeCenter = [-globeRotation.value[0], -globeRotation.value[1]]
  const globeVisible = geoDistance([city.lng, city.lat], globeCenter) < Math.PI / 2
  return { ...city, mapX, mapY, globeVisible }
}

const selectedMapCity = computed(() => {
  const cityCountryId = weatherStore.selectedCity.countryId ?? (weatherStore.selectedCity.id.startsWith('city_') ? '410' : null)
  return cityCountryId === selectedCountryId.value ? weatherStore.selectedCity : null
})

const worldMapCities = computed(() => {
  if (!selectedCountryId.value) return []
  if (selectedCountryId.value === '410') {
    return weatherStore.weatherList
      .filter((city) => city.id.startsWith('city_'))
      .map((city) => projectWorldCity({ ...city, isCapital: city.id === 'city_01' }))
      .filter((city) => city.globeVisible)
  }

  const existingCity = weatherStore.weatherList.find((city) => city.countryId === selectedCountryId.value)
  if (existingCity) return [projectWorldCity(existingCity)].filter((city) => city.globeVisible)
  const capital = getCapitalPlaceholder(selectedCountryId.value)
  return capital ? [projectWorldCity(capital)].filter((city) => city.globeVisible) : []
})

const mapPreviewCity = computed(() => (
  worldMapCities.value.find((city) => city.id === hoveredMapCityId.value)
  ?? selectedMapCity.value
  ?? worldMapCities.value[0]
  ?? null
))

const initialConsonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const modernInitialConsonants = 'ᄀᄁᄂᄃᄄᄅᄆᄇᄈᄉᄊᄋᄌᄍᄎᄏᄐᄑᄒ'

function normalizeSearchText(text) {
  return [...text.normalize('NFKC')]
    .map((character) => {
      const consonantIndex = modernInitialConsonants.indexOf(character)
      return consonantIndex >= 0 ? initialConsonants[consonantIndex] : character
    })
    .join('')
    .replaceAll(' ', '')
    .toLowerCase()
}

function getInitialConsonants(text) {
  return [...text].map((character) => {
    const code = character.charCodeAt(0) - 0xac00
    if (code < 0 || code > 11171) return character
    return initialConsonants[Math.floor(code / 588)]
  }).join('')
}

const mapSearchResults = computed(() => {
  const keyword = normalizeSearchText(mapSearchQuery.value.trim())
  if (!keyword) return []

  const cityResults = weatherStore.weatherList
    .filter((city) => {
      const name = normalizeSearchText(city.name)
      const area = normalizeSearchText(city.area)
      return name.includes(keyword)
        || area.includes(keyword)
        || getInitialConsonants(city.name).includes(keyword)
    })
    .map((city) => ({
      id: `search-city-${city.id}`,
      type: 'city',
      label: city.name,
      subLabel: `${city.area} · 지역`,
      city,
    }))

  const countryResults = worldCountries
    .filter((country) => {
      const metadata = countryMetadataById.get(country.id)
      const terms = [
        getCountryLabel(country.id),
        metadata?.name?.common,
        metadata?.name?.official,
        metadata?.cca2,
        metadata?.cca3,
      ].filter(Boolean)
      return terms.some((term) => normalizeSearchText(term).includes(keyword))
    })
    .map((country) => ({
      id: `search-country-${country.id}`,
      type: 'country',
      label: getCountryLabel(country.id),
      subLabel: `${countryMetadataById.get(country.id)?.name?.common ?? country.name} · 국가`,
      country,
    }))

  return [...cityResults, ...countryResults].slice(0, 8)
})

// 검색어와 computed 결과를 자동 추적해 스크린리더용 결과 문구를 갱신합니다.
watchEffect(() => {
  const keyword = mapSearchQuery.value.trim()
  mapSearchFeedback.value = keyword
    ? `‘${keyword}’ 검색 결과 ${mapSearchResults.value.length}개`
    : ''
})

function selectMapSearchResult(result) {
  if (selectedCountryId.value) {
    worldCityRequestId += 1
    worldCityLoading.value = false
    worldCityLoadingCountryId.value = null
    selectedCountryId.value = null
    hoveredCountryId.value = null
    hoveredMapCityId.value = null
  }
  mapSearchQuery.value = result.label
  mapSearchFocused.value = false

  if (result.type === 'country') {
    globeMoved.value = false
    selectWorldCountry(result.country)
    return
  }

  const countryId = result.city.countryId ?? '410'
  const country = worldCountries.find((item) => item.id === countryId)
  if (!country) return
  selectWorldCountry(country)
  weatherStore.selectCity(result.city)
}

function animateGlobeTo(targetRotation, targetZoom) {
  window.cancelAnimationFrame(globeAnimationFrame)
  const startRotation = [...globeRotation.value]
  const startZoom = globeZoom.value
  const longitudeDelta = ((targetRotation[0] - startRotation[0] + 540) % 360) - 180
  const latitudeDelta = targetRotation[1] - startRotation[1]
  const startedAt = performance.now()

  const drawFrame = (time) => {
    const progress = Math.min(1, (time - startedAt) / 720)
    const eased = 1 - Math.pow(1 - progress, 3)
    globeRotation.value = [
      startRotation[0] + longitudeDelta * eased,
      startRotation[1] + latitudeDelta * eased,
      0,
    ]
    globeZoom.value = startZoom + (targetZoom - startZoom) * eased
    if (progress < 1) globeAnimationFrame = window.requestAnimationFrame(drawFrame)
    else globeAnimationFrame = null
  }

  globeAnimationFrame = window.requestAnimationFrame(drawFrame)
}

function clampGlobeZoom(value) {
  return Math.min(28, Math.max(0.72, value))
}

function zoomGlobeBy(direction) {
  const zoomFactor = direction > 0 ? 1.3 : 1 / 1.3
  animateGlobeTo(globeRotation.value, clampGlobeZoom(globeZoom.value * zoomFactor))
}

function handleGlobeWheel(event) {
  if (selectedCountryId.value) return
  window.cancelAnimationFrame(globeAnimationFrame)
  globeAnimationFrame = null
  const zoomFactor = Math.exp(-event.deltaY * 0.0014)
  globeZoom.value = clampGlobeZoom(globeZoom.value * zoomFactor)
}

function getCapitalPlaceholder(countryId) {
  const metadata = countryMetadataById.get(countryId)
  if (!metadata?.capital?.[0] || !metadata?.latlng) return null
  return {
    id: `capital_${metadata.cca3}`,
    name: metadata.capital[0],
    area: getCountryLabel(countryId),
    countryId,
    lat: metadata.latlng[0],
    lng: metadata.latlng[1],
    isCapital: true,
    isCapitalPlaceholder: true,
  }
}

function getCountryFocusZoom(country, longitude, latitude) {
  const focusProjection = geoOrthographic()
    .translate([WORLD_MAP_WIDTH / 2, WORLD_MAP_HEIGHT / 2])
    .scale(215)
    .clipAngle(90)
    .precision(0.35)
    .rotate([-longitude, -latitude, 0])
  const [[x0, y0], [x1, y1]] = geoPath(focusProjection).bounds(country.feature)
  const countrySize = Math.max(x1 - x0, y1 - y0)

  if (!Number.isFinite(countrySize) || countrySize <= 0) return 4
  return clampGlobeZoom(395 / Math.max(14, countrySize))
}

function selectWorldCountry(country) {
  if (!countryMetadataById.has(country?.id)) return
  if (selectedCountryId.value) return
  if (globeMoved.value) {
    globeMoved.value = false
    return
  }
  selectedCountryId.value = country.id
  hoveredMapCityId.value = null
  const [longitude, latitude] = geoCentroid(country.feature)
  const focusZoom = getCountryFocusZoom(country, longitude, latitude)
  animateGlobeTo([-longitude, -latitude, 0], focusZoom)

  const existingCapital = country.id === '410'
    ? weatherStore.weatherList.find((city) => city.id === 'city_01')
    : weatherStore.weatherList.find((city) => city.countryId === country.id)
  if (existingCapital) {
    weatherStore.selectCity(existingCapital)
    return
  }
  const capital = getCapitalPlaceholder(country.id)
  if (capital) void selectWorldMapCity(capital)
}

function selectMajorCountry(countryId) {
  const country = worldCountries.find((item) => item.id === countryId)
  if (!country) return
  globeMoved.value = false
  selectWorldCountry(country)
}

function resetWorldMap() {
  worldCityRequestId += 1
  worldCityLoading.value = false
  worldCityLoadingCountryId.value = null
  selectedCountryId.value = null
  hoveredCountryId.value = null
  hoveredMapCityId.value = null
  mapSearchQuery.value = ''
  mapSearchFocused.value = false
  animateGlobeTo([...KOREA_GLOBE_ROTATION], 1)
}

function startGlobeDrag(event) {
  if (selectedCountryId.value) return
  window.cancelAnimationFrame(globeAnimationFrame)
  globeAnimationFrame = null
  globeDragging.value = true
  globeMoved.value = false
  globePointer.value = {
    x: event.clientX,
    y: event.clientY,
    rotation: [...globeRotation.value],
  }
}

function moveGlobe(event) {
  if (!globeDragging.value) return
  const deltaX = event.clientX - globePointer.value.x
  const deltaY = event.clientY - globePointer.value.y
  if (Math.abs(deltaX) + Math.abs(deltaY) > 8) globeMoved.value = true
  globeRotation.value = [
    globePointer.value.rotation[0] + deltaX * 0.3,
    Math.max(-82, Math.min(82, globePointer.value.rotation[1] - deltaY * 0.3)),
    0,
  ]
}

function endGlobeDrag() {
  if (!globeDragging.value) return
  globeDragging.value = false
}

async function selectWorldMapCity(city) {
  if (!city.isCapitalPlaceholder) {
    weatherStore.selectCity(city)
    hoveredMapCityId.value = null
    return
  }

  const countryId = city.countryId
  const metadata = countryMetadataById.get(countryId)
  if (!metadata) return
  const requestId = ++worldCityRequestId
  worldCityLoading.value = true
  worldCityLoadingCountryId.value = countryId
  try {
    const locations = await searchOpenMeteoLocations(metadata.capital[0], {
      count: 10,
      countryCode: metadata.cca2,
    })
    if (requestId !== worldCityRequestId || selectedCountryId.value !== countryId) return
    const location = locations[0]
    const latitude = location?.latitude ?? metadata.latlng[0]
    const longitude = location?.longitude ?? metadata.latlng[1]
    const seed = [...metadata.cca3].reduce((sum, character) => sum + character.charCodeAt(0), 0)
    const constellationNames = ['오리온자리', '사자자리', '거문고자리', '페가수스자리', '백조자리', '독수리자리']
    const accents = ['#8276df', '#4ca6ca', '#ad7ecb', '#7398df', '#bb83e6', '#58a9bd']
    const worldCity = {
      id: `world_${metadata.cca3}`,
      name: location?.name ?? metadata.capital[0],
      area: getCountryLabel(countryId),
      countryId,
      isCapital: true,
      lat: latitude,
      lng: longitude,
      temp: 20,
      feels: 20,
      status: '실시간 기상 연결 중',
      icon: '✦',
      humidity: 0,
      rain: 0,
      dust: '확인 전',
      visibility: '확인 전',
      skyScore: 70 + (seed % 25),
      accent: accents[seed % accents.length],
      skyPosition: `${25 + (seed % 60)}% center`,
      constellation: constellationNames[seed % constellationNames.length],
      myth: '이 지역의 밤하늘에서 계절에 따라 선명하게 만날 수 있는 대표 별자리예요.',
      tip: '도심 불빛에서 벗어나 시야가 트인 곳에서 15분 정도 눈을 어둠에 적응시켜 보세요.',
      news: '현재 시각과 위치를 기준으로 가장 높은 행성과 관측 방향을 계산했어요.',
    }
    weatherStore.weatherList.push(worldCity)
    weatherStore.selectCity(worldCity)
    hoveredMapCityId.value = null
    await refreshWorldCityWeather(worldCity, requestId)
  } catch {
    if (requestId !== worldCityRequestId || selectedCountryId.value !== countryId) return
    const fallbackCity = {
      ...city,
      id: `world_${metadata.cca3}`,
      isCapitalPlaceholder: false,
      temp: 20, feels: 20, status: '좌표 연결 실패', icon: '✦', humidity: 0, rain: 0,
      dust: '확인 전', visibility: '확인 전', skyScore: 70, accent: '#8276df', skyPosition: '50% center',
      constellation: '오리온자리', myth: '세계 여러 지역에서 사랑받는 겨울철 대표 별자리예요.',
      tip: '지평선이 트이고 조명이 적은 곳을 찾아 하늘을 천천히 살펴보세요.', news: '천체 위치는 선택 좌표를 기준으로 계산합니다.',
    }
    weatherStore.weatherList.push(fallbackCity)
    weatherStore.selectCity(fallbackCity)
  } finally {
    if (requestId === worldCityRequestId) {
      worldCityLoading.value = false
      worldCityLoadingCountryId.value = null
    }
  }
}


async function refreshWorldCityWeather(city, requestId) {
  try {
    const { forecast, airQuality } = await getOpenMeteoDetail(city)
    if (requestId !== worldCityRequestId) return

    const weather = forecast.current
    const pm25 = airQuality?.current?.pm2_5 ?? 0
    const condition = getWeatherCondition(weather.weather_code)
    const visibilityKm = (weather.visibility ?? 0) / 1000
    const rainProbability = forecast.hourly?.precipitation_probability?.[0] ?? 0
    const skyScore = Math.round(Math.max(20, Math.min(99,
      100 - (weather.cloud_cover ?? 0) * 0.48 - rainProbability * 0.22 - pm25 * 0.35,
    )))
    const cityIndex = weatherStore.weatherList.findIndex((item) => item.id === city.id)
    if (cityIndex < 0) return

    weatherStore.weatherList[cityIndex] = {
      ...weatherStore.weatherList[cityIndex],
      temp: Math.round(weather.temperature_2m),
      feels: Math.round(weather.apparent_temperature),
      status: condition.label,
      icon: condition.icon,
      humidity: Math.round(weather.relative_humidity_2m),
      rain: Math.round(rainProbability),
      dust: getAirQualityLabel(pm25),
      visibility: `${visibilityKm.toFixed(1)} km`,
      skyScore,
      timezone: forecast.timezone,
      utcOffsetHours: forecast.utc_offset_seconds / 3600,
    }
    weatherStore.selectedCityId = city.id
    weatherStore.detailMessage = `${city.name}의 실시간 날씨와 천체 정보를 연결했어요.`
  } catch {
    const cityIndex = weatherStore.weatherList.findIndex((item) => item.id === city.id)
    if (cityIndex >= 0) {
      weatherStore.weatherList[cityIndex] = {
        ...weatherStore.weatherList[cityIndex],
        status: '기상 연결 지연',
      }
    }
  }
}

  onBeforeUnmount(() => {
    window.cancelAnimationFrame(globeAnimationFrame)
  })

  return {
    WORLD_MAP_WIDTH,
    WORLD_MAP_HEIGHT,
    majorCountryShortcuts,
    observatoryProgramTypes,
    mapSearchQuery,
    mapSearchFocused,
    mapSearchFeedback,
    hoveredMapCityId,
    hoveredCountryId,
    selectedCountryId,
    worldCityLoading,
    worldCityLoadingCountryId,
    globeZoom,
    globeDragging,
    mapSearchResults,
    selectMapSearchResult,
    getCountryLabel,
    resetWorldMap,
    zoomGlobeBy,
    startGlobeDrag,
    moveGlobe,
    endGlobeDrag,
    handleGlobeWheel,
    globeSpherePath,
    globeGraticulePath,
    globeCountries,
    selectWorldCountry,
    globeBodyMarkers,
    worldMapCities,
    selectWorldMapCity,
    selectedMapCity,
    mapPreviewCity,
    selectedCountryMetadata,
    selectedObservatory,
    selectMajorCountry,
  }
}
