import { defineStore } from 'pinia'

const storageKey = 'stella-temperature-unit'

function getSavedUnit() {
  if (typeof window === 'undefined') return 'celsius'
  const savedUnit = localStorage.getItem(storageKey)
  return savedUnit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
}

export const useConfigStore = defineStore('config', {
  state: () => ({
    unit: getSavedUnit(),
  }),
  getters: {
    unitSymbol: (state) => state.unit === 'celsius' ? '°C' : '°F',
  },
  actions: {
    setUnit(unit) {
      this.unit = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
      if (typeof window !== 'undefined') localStorage.setItem(storageKey, this.unit)
    },
    toggleUnit() {
      this.setUnit(this.unit === 'celsius' ? 'fahrenheit' : 'celsius')
    },
    convertTemperature(celsius) {
      const numericTemperature = Number(celsius)
      if (!Number.isFinite(numericTemperature)) return celsius
      return this.unit === 'fahrenheit'
        ? Math.round((numericTemperature * 9) / 5 + 32)
        : Math.round(numericTemperature)
    },
    formatTemperature(celsius) {
      return `${this.convertTemperature(celsius)}${this.unitSymbol}`
    },
  },
})
