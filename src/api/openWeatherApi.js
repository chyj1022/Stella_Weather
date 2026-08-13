import { openWeatherClient, requireOpenWeatherApiKey } from './openWeatherClient'

function createLocationParams(city, extraParams = {}) {
  if (!Number.isFinite(city?.lat) || !Number.isFinite(city?.lng)) {
    throw new TypeError('날씨 요청에는 유효한 위도와 경도가 필요합니다.')
  }

  return {
    lat: city.lat,
    lon: city.lng,
    appid: requireOpenWeatherApiKey(),
    units: 'metric',
    lang: 'kr',
    ...extraParams,
  }
}

export async function getCurrentWeather(city, options = {}) {
  const response = await openWeatherClient.get('/data/2.5/weather', {
    params: createLocationParams(city),
    signal: options.signal,
  })

  return response.data
}

export async function getFiveDayForecast(city, options = {}) {
  const response = await openWeatherClient.get('/data/2.5/forecast', {
    params: createLocationParams(city),
    signal: options.signal,
  })

  return response.data
}

export async function getAirPollution(city, options = {}) {
  const response = await openWeatherClient.get('/data/2.5/air_pollution', {
    params: createLocationParams(city, { units: undefined, lang: undefined }),
    signal: options.signal,
  })

  return response.data
}

export async function getOpenWeatherDetail(city, options = {}) {
  // 공기질 요청 하나가 실패해도 현재 날씨와 예보까지 버리지 않습니다.
  const [current, forecast, airPollution] = await Promise.all([
    getCurrentWeather(city, options),
    getFiveDayForecast(city, options),
    getAirPollution(city, options).catch(() => null),
  ])

  return { current, forecast, airPollution }
}
