import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWeatherStore } from '@/stores/weatherStore'

export function useWeatherDashboard() {
  const router = useRouter()
  const weatherStore = useWeatherStore()

  const dashboardProps = computed(() => ({
    weatherList: weatherStore.weatherList,
    selectedCityId: weatherStore.selectedCityId,
    sunTimesByCity: weatherStore.sunTimesByCity,
    detailMessage: weatherStore.detailMessage,
    stellariumUrl: weatherStore.stellariumUrl,
    selectedCityName: weatherStore.selectedCity.name,
    todayLabel: weatherStore.todayLabel,
    lastUpdatedAt: weatherStore.lastUpdatedAt,
    liveCityCount: Object.values(weatherStore.sourceByCityId).filter((source) => source !== 'mock').length,
    totalCityCount: weatherStore.weatherList.filter((city) => city.id.startsWith('city_')).length,
    loading: weatherStore.loading,
  }))

  function selectCity(city) {
    weatherStore.selectCity(city)
  }

  async function openCityDetail(city) {
    weatherStore.selectCity(city)
    await router.push({ name: 'weather-detail', params: { cityId: city.id } })
  }

  return {
    weatherStore,
    dashboardProps,
    selectCity,
    openCityDetail,
  }
}
