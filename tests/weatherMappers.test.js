import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createMockWeatherDetail,
  mapOpenMeteoAirQuality,
  mapOpenWeatherCurrent,
} from '../src/utils/weatherMappers.js'

const city = {
  id: 'city_test',
  name: '테스트',
  temp: 20,
  feels: 19,
  humidity: 55,
  rain: 10,
  status: '맑음',
  icon: '☀︎',
  visibility: '20 km',
  skyScore: 80,
  dust: '좋음',
}

test('OpenWeather 현재 응답을 화면 모델로 정규화한다', () => {
  const mapped = mapOpenWeatherCurrent({
    weather: [{ id: 800, description: '맑음', icon: '01d' }],
    main: { temp: 21.4, feels_like: 20.8, humidity: 48, pressure: 1012 },
    visibility: 18_000,
    clouds: { all: 7 },
    wind: { speed: 2.5 },
    dt: 1_700_000_000,
  }, city)

  assert.equal(mapped.temp, 21.4)
  assert.equal(mapped.icon, '☀︎')
  assert.equal(mapped.visibility, '18 km')
  assert.ok(mapped.skyScore >= 0 && mapped.skyScore <= 100)
})

test('OpenWeather의 온흐림 번역은 흐림으로 표시한다', () => {
  const mapped = mapOpenWeatherCurrent({
    weather: [{ id: 804, description: '온흐림', icon: '04d' }],
    main: { temp: 20, feels_like: 20, humidity: 70 },
    clouds: { all: 100 },
  }, city)

  assert.equal(mapped.status, '흐림')
})

test('보조 공기질 API의 부분 실패를 정보 없음으로 처리한다', () => {
  assert.deepEqual(mapOpenMeteoAirQuality(null), {
    index: null,
    standard: 'european',
    label: '정보 없음',
    pm25: null,
    pm10: null,
    components: {},
  })
})

test('모든 API 실패 시에도 상세 화면 모델을 만든다', () => {
  const fallback = createMockWeatherDetail(city, '연결 실패')

  assert.equal(fallback.source, 'mock')
  assert.equal(fallback.current.temp, city.temp)
  assert.equal(fallback.daily.length, 5)
  assert.equal(fallback.warning, '연결 실패')
})
