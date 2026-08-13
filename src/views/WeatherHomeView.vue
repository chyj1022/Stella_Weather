<script setup>
import WeatherDashboard from '@/components/weather/WeatherDashboard.vue'
import { useWeatherDashboard } from '@/composables/useWeatherDashboard'

defineOptions({ name: 'WeatherHomeView' })

const { weatherStore, dashboardProps, selectCity, openCityDetail } = useWeatherDashboard()
</script>

<template>
  <WeatherDashboard
    eyebrow="LOCAL SKY WEATHER"
    :title="'어디에서 별을\n기다리고 있나요?'"
    description="도시를 선택하면 실제 날씨 API와 지역별 밤하늘 관측 정보를 함께 보여드려요."
    v-bind="dashboardProps"
    @select-city="selectCity"
    @show-detail="openCityDetail"
  >
    <div v-if="weatherStore.error" class="weather-api-notice" role="status">
      <span>API 연결 안내</span>
      <p>{{ weatherStore.error }} 저장된 기본 데이터로 화면을 계속 사용할 수 있어요.</p>
      <button type="button" @click="weatherStore.refresh()">다시 시도</button>
    </div>
  </WeatherDashboard>
</template>

<style scoped>
.weather-api-notice {
  display: flex;
  gap: 14px;
  align-items: center;
  margin: 34px 0 -28px;
  padding: 13px 16px;
  border: 1px solid rgba(245, 189, 126, 0.22);
  border-radius: 15px;
  color: rgba(255, 234, 210, 0.86);
  background: rgba(196, 120, 65, 0.08);
  font-size: 11px;
}

.weather-api-notice span { color: #ffd19a; font-weight: 700; white-space: nowrap; }
.weather-api-notice p { flex: 1; margin: 0; }
.weather-api-notice button { border: 0; color: #f5d0a6; background: none; cursor: pointer; }

@media (max-width: 640px) {
  .weather-api-notice { align-items: flex-start; flex-wrap: wrap; }
  .weather-api-notice p { flex-basis: calc(100% - 90px); }
}
</style>
