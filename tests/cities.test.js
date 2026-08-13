import assert from 'node:assert/strict'
import test from 'node:test'
import { createWeatherCities } from '../src/data/cities.js'

test('전국 대표 지역의 ID와 좌표는 유효하고 중복되지 않는다', () => {
  const cities = createWeatherCities()
  const ids = cities.map((city) => city.id)

  assert.equal(cities.length, 45)
  assert.equal(new Set(ids).size, cities.length)
  assert.ok(cities.every((city) => Number.isFinite(city.lat) && Number.isFinite(city.lng)))
  assert.ok(cities.every((city) => city.province))
})

test('울산 5개 구군과 거제를 포함한다', () => {
  const cities = createWeatherCities()
  const ulsanAreas = cities
    .filter((city) => city.name === '울산')
    .map((city) => city.area)
    .sort()

  assert.deepEqual(ulsanAreas, ['남구', '동구', '북구', '울주군', '중구'].sort())
  assert.ok(cities.some((city) => city.name === '거제' && city.area === '거제시'))
})
