import { defineStore } from 'pinia'

const storageKey = 'stella-favorite-city-ids'
const seedStorageKey = 'stella-favorites-seeded-v2'
const defaultFavoriteCityId = 'city_09'

function getSavedFavoriteIds() {
  if (typeof window === 'undefined') return [defaultFavoriteCityId]

  try {
    const savedIds = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    const validIds = Array.isArray(savedIds) ? savedIds.filter((id) => typeof id === 'string') : []
    if (localStorage.getItem(seedStorageKey)) return validIds

    const initialIds = validIds.includes(defaultFavoriteCityId)
      ? validIds
      : [defaultFavoriteCityId, ...validIds]
    localStorage.setItem(storageKey, JSON.stringify(initialIds))
    localStorage.setItem(seedStorageKey, 'true')
    return initialIds
  } catch {
    return [defaultFavoriteCityId]
  }
}

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    cityIds: getSavedFavoriteIds(),
  }),
  getters: {
    count: (state) => state.cityIds.length,
    hasFavorite: (state) => (cityId) => state.cityIds.includes(cityId),
  },
  actions: {
    save() {
      if (typeof window !== 'undefined') {
        localStorage.setItem(storageKey, JSON.stringify(this.cityIds))
      }
    },
    toggle(cityId) {
      this.cityIds = this.cityIds.includes(cityId)
        ? this.cityIds.filter((savedId) => savedId !== cityId)
        : [...this.cityIds, cityId]
      this.save()
    },
    clear() {
      this.cityIds = []
      this.save()
    },
  },
})
