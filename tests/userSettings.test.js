import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { getZodiac, useUserSettingsStore } from '../src/stores/userSettingsStore.js'

test('생일 경계에 맞는 별자리를 계산한다', () => {
  assert.deepEqual(getZodiac('1998-08-18'), { name: '사자자리', symbol: '♌' })

  const boundaries = [
    ['01-19', '염소자리'], ['01-20', '물병자리'],
    ['02-18', '물병자리'], ['02-19', '물고기자리'],
    ['03-20', '물고기자리'], ['03-21', '양자리'],
    ['04-19', '양자리'], ['04-20', '황소자리'],
    ['05-20', '황소자리'], ['05-21', '쌍둥이자리'],
    ['06-21', '쌍둥이자리'], ['06-22', '게자리'],
    ['07-22', '게자리'], ['07-23', '사자자리'],
    ['08-22', '사자자리'], ['08-23', '처녀자리'],
    ['09-23', '처녀자리'], ['09-24', '천칭자리'],
    ['10-22', '천칭자리'], ['10-23', '전갈자리'],
    ['11-22', '전갈자리'], ['11-23', '사수자리'],
    ['12-24', '사수자리'], ['12-25', '염소자리'],
  ]

  boundaries.forEach(([date, expected]) => {
    assert.equal(getZodiac(`2000-${date}`).name, expected, `${date}은(는) ${expected}`)
  })
})

test('태어난 지역은 입력하지 않아도 저장할 수 있다', () => {
  setActivePinia(createPinia())
  const store = useUserSettingsStore()
  const result = store.saveSettings({
    ...store.settingsSnapshot,
    birthPlace: '   ',
  }, ['city_01'])

  assert.equal(result.valid, true)
  assert.equal(result.settings.birthPlace, '')
})
