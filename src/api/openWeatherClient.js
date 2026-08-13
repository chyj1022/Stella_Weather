import axios from 'axios'

const OPEN_WEATHER_BASE_URL = 'https://api.openweathermap.org'

export const openWeatherClient = axios.create({
  baseURL: OPEN_WEATHER_BASE_URL,
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
  },
})

export function getOpenWeatherApiKey() {
  return String(import.meta.env.VITE_OPENWEATHER_API_KEY ?? '').trim()
}

export function hasOpenWeatherApiKey() {
  return getOpenWeatherApiKey().length > 0
}

export function requireOpenWeatherApiKey() {
  const apiKey = getOpenWeatherApiKey()

  if (!apiKey) {
    const error = new Error('VITE_OPENWEATHER_API_KEY가 설정되지 않았습니다.')
    error.code = 'OPENWEATHER_API_KEY_MISSING'
    throw error
  }

  return apiKey
}
