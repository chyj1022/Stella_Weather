import { defineStore } from 'pinia'

const STORAGE_KEY = 'stella-user-settings'

export const DEFAULT_USER_SETTINGS = Object.freeze({
  birthday: '1998-08-18',
  birthTime: '09:00',
  birthPlace: '',
  notifications: true,
  defaultCityId: 'city_01',
})

export const ZODIAC_PERIODS = Object.freeze({
  물병자리: '01.20 ~ 02.18',
  물고기자리: '02.19 ~ 03.20',
  양자리: '03.21 ~ 04.19',
  황소자리: '04.20 ~ 05.20',
  쌍둥이자리: '05.21 ~ 06.21',
  게자리: '06.22 ~ 07.22',
  사자자리: '07.23 ~ 08.22',
  처녀자리: '08.23 ~ 09.23',
  천칭자리: '09.24 ~ 10.22',
  전갈자리: '10.23 ~ 11.22',
  사수자리: '11.23 ~ 12.24',
  염소자리: '12.25 ~ 01.19',
})

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function isValidTime(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return false

  const [hour, minute] = value.split(':').map(Number)
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59
}

function readLegacySettings() {
  return {
    birthday: localStorage.getItem('stella-birthday') || DEFAULT_USER_SETTINGS.birthday,
    birthTime: localStorage.getItem('stella-birth-time') || DEFAULT_USER_SETTINGS.birthTime,
    birthPlace: localStorage.getItem('stella-birth-place') || DEFAULT_USER_SETTINGS.birthPlace,
    notifications: localStorage.getItem('stella-notifications') !== 'false',
    defaultCityId: localStorage.getItem('stella-default-city-id') || DEFAULT_USER_SETTINGS.defaultCityId,
  }
}

function sanitizeSettings(candidate = {}) {
  const birthPlace = typeof candidate.birthPlace === 'string' ? candidate.birthPlace.trim() : ''
  const birthTime = candidate.birthTime === ''
    ? ''
    : (isValidTime(candidate.birthTime) ? candidate.birthTime : DEFAULT_USER_SETTINGS.birthTime)

  return {
    birthday: isValidDate(candidate.birthday) ? candidate.birthday : DEFAULT_USER_SETTINGS.birthday,
    birthTime,
    birthPlace,
    notifications: candidate.notifications !== false,
    defaultCityId: typeof candidate.defaultCityId === 'string' && candidate.defaultCityId
      ? candidate.defaultCityId
      : DEFAULT_USER_SETTINGS.defaultCityId,
  }
}

function getSavedSettings() {
  if (typeof window === 'undefined') return { ...DEFAULT_USER_SETTINGS }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return sanitizeSettings(saved && typeof saved === 'object' ? saved : readLegacySettings())
  } catch {
    return sanitizeSettings(readLegacySettings())
  }
}

export function getZodiac(birthday) {
  const [, monthText = '8', dayText = '18'] = birthday.split('-')
  const month = Number(monthText)
  const day = Number(dayText)
  // 과제에서 사용하는 12궁 날짜표의 각 달 별자리 전환일입니다.
  const edges = [20, 19, 21, 20, 21, 22, 23, 23, 24, 23, 23, 25]
  const signs = [
    ['염소자리', '♑'], ['물병자리', '♒'], ['물고기자리', '♓'], ['양자리', '♈'],
    ['황소자리', '♉'], ['쌍둥이자리', '♊'], ['게자리', '♋'], ['사자자리', '♌'],
    ['처녀자리', '♍'], ['천칭자리', '♎'], ['전갈자리', '♏'], ['사수자리', '♐'],
  ]
  const safeMonth = Number.isInteger(month) && month >= 1 && month <= 12 ? month : 8
  const safeDay = Number.isInteger(day) && day >= 1 && day <= 31 ? day : 18
  const index = safeDay < edges[safeMonth - 1] ? (safeMonth + 11) % 12 : safeMonth % 12
  return { name: signs[index][0], symbol: signs[index][1] }
}

export const useUserSettingsStore = defineStore('userSettings', {
  state: () => ({
    ...getSavedSettings(),
    savedAt: null,
  }),
  getters: {
    zodiac: (state) => getZodiac(state.birthday),
    settingsSnapshot: (state) => ({
      birthday: state.birthday,
      birthTime: state.birthTime,
      birthPlace: state.birthPlace,
      notifications: state.notifications,
      defaultCityId: state.defaultCityId,
    }),
  },
  actions: {
    validateDraft(draft, validCityIds = []) {
      const errors = {}

      if (!isValidDate(draft.birthday)) errors.birthday = '올바른 생년월일을 입력해 주세요.'
      if (draft.birthTime !== '' && !isValidTime(draft.birthTime)) {
        errors.birthTime = '올바른 시각을 입력하거나 시간 모름을 선택해 주세요.'
      }
      if (validCityIds.length > 0 && !validCityIds.includes(draft.defaultCityId)) {
        errors.defaultCityId = '목록에 있는 관측 위치를 선택해 주세요.'
      }

      return { valid: Object.keys(errors).length === 0, errors }
    },
    saveSettings(draft, validCityIds = []) {
      const validation = this.validateDraft(draft, validCityIds)
      if (!validation.valid) return validation

      const nextSettings = sanitizeSettings(draft)
      Object.assign(this, nextSettings)

      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings))
      }
      this.savedAt = Date.now()
      return { valid: true, errors: {}, settings: { ...nextSettings } }
    },
    ensureValidDefaultCity(validCityIds = []) {
      if (validCityIds.length === 0 || validCityIds.includes(this.defaultCityId)) return false

      this.defaultCityId = validCityIds[0]
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settingsSnapshot))
      }
      return true
    },
    resetSettings(validCityIds = []) {
      const defaultCityId = validCityIds.includes(DEFAULT_USER_SETTINGS.defaultCityId)
        ? DEFAULT_USER_SETTINGS.defaultCityId
        : (validCityIds[0] ?? DEFAULT_USER_SETTINGS.defaultCityId)
      return this.saveSettings({ ...DEFAULT_USER_SETTINGS, defaultCityId }, validCityIds)
    },
  },
})
