import axios from 'axios'

const forecastClient = axios.create({
  baseURL: 'https://api.open-meteo.com',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
})

const airQualityClient = axios.create({
  baseURL: 'https://air-quality-api.open-meteo.com',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
})

const geocodingClient = axios.create({
  baseURL: 'https://geocoding-api.open-meteo.com',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
})

function createLocationParams(city) {
  if (!Number.isFinite(city?.lat) || !Number.isFinite(city?.lng)) {
    throw new TypeError('날씨 요청에는 유효한 위도와 경도가 필요합니다.')
  }

  return {
    latitude: city.lat,
    longitude: city.lng,
  }
}

export async function getOpenMeteoForecast(city, options = {}) {
  const response = await forecastClient.get('/v1/forecast', {
    params: {
      ...createLocationParams(city),
      current: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'is_day',
        'precipitation',
        'rain',
        'weather_code',
        'cloud_cover',
        'visibility',
        'wind_speed_10m',
      ].join(','),
      hourly: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'precipitation_probability',
        'weather_code',
        'cloud_cover',
        'visibility',
        'wind_speed_10m',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
        'precipitation_probability_max',
      ].join(','),
      forecast_days: 5,
      timezone: 'auto',
    },
    signal: options.signal,
  })

  return response.data
}

export async function getOpenMeteoAirQuality(city, options = {}) {
  const response = await airQualityClient.get('/v1/air-quality', {
    params: {
      ...createLocationParams(city),
      current: [
        'european_aqi',
        'pm10',
        'pm2_5',
        'carbon_monoxide',
        'nitrogen_dioxide',
        'ozone',
      ].join(','),
      timezone: 'auto',
    },
    signal: options.signal,
  })

  return response.data
}

export async function searchOpenMeteoLocations(query, options = {}) {
  const normalizedQuery = String(query ?? '').trim()

  if (normalizedQuery.length < 2) {
    return []
  }

  const response = await geocodingClient.get('/v1/search', {
    params: {
      name: normalizedQuery,
      count: options.count ?? 8,
      language: options.language ?? 'ko',
      format: 'json',
      ...(options.countryCode ? { countryCode: options.countryCode } : {}),
    },
    signal: options.signal,
  })

  return response.data?.results ?? []
}

export async function getOpenMeteoPlannerForecast(params, options = {}) {
  const response = await forecastClient.get('/v1/forecast', {
    params,
    signal: options.signal,
  })

  return response.data
}

export async function getOpenMeteoDetail(city, options = {}) {
  // 보조 공기질 서비스 장애는 핵심 예보를 가리지 않도록 부분 실패를 허용합니다.
  const [forecast, airQuality] = await Promise.all([
    getOpenMeteoForecast(city, options),
    getOpenMeteoAirQuality(city, options).catch(() => null),
  ])

  return { forecast, airQuality }
}
