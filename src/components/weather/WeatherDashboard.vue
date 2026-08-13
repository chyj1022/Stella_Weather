<script setup>
import PageTitle from '@/components/common/PageTitle.vue'
import WeatherParent from '@/components/weather/WeatherParent.vue'

defineProps({
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  weatherList: { type: Array, required: true },
  selectedCityId: { type: String, required: true },
  sunTimesByCity: { type: Object, required: true },
  detailMessage: { type: String, required: true },
  stellariumUrl: { type: String, required: true },
  selectedCityName: { type: String, required: true },
  todayLabel: { type: String, required: true },
  lastUpdatedAt: { type: String, default: null },
  liveCityCount: { type: Number, default: 0 },
  totalCityCount: { type: Number, default: 0 },
  loading: { type: Boolean, default: false },
  showWeather: { type: Boolean, default: true },
  favoritesMode: { type: Boolean, default: false },
})

const emit = defineEmits(['select-city', 'show-detail'])
</script>

<template>
  <section class="page content-page">
    <div class="weather-page-heading">
      <PageTitle :eyebrow="eyebrow" :title="title" :description="description" />
      <slot name="page-actions" />
    </div>
    <slot />
    <p class="weather-data-status" role="status">
      <span :class="{ loading }">{{ loading ? '날씨 갱신 중' : '날씨 데이터' }}</span>
      OpenWeatherMap 우선 · API 반영 {{ liveCityCount }}/{{ totalCityCount }}개 지역
      <time v-if="lastUpdatedAt">· {{ new Date(lastUpdatedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) }} 갱신</time>
    </p>
    <WeatherParent
      v-if="showWeather"
      :weather-list="weatherList"
      :selected-city-id="selectedCityId"
      :sun-times-by-city="sunTimesByCity"
      :detail-message="detailMessage"
      :stellarium-url="stellariumUrl"
      :selected-city-name="selectedCityName"
      :today-label="todayLabel"
      :favorites-mode="favoritesMode"
      @select-city="emit('select-city', $event)"
      @show-detail="emit('show-detail', $event)"
    />
  </section>
</template>

<style scoped>
.weather-page-heading { display: flex; gap: 30px; align-items: end; justify-content: space-between; }
.weather-page-heading > :first-child { min-width: 0; }
.weather-data-status { display: flex; flex-wrap: wrap; gap: 5px 8px; align-items: center; margin: 30px 0 -28px; color: rgba(238,236,250,.62); font-size: 13px; }
.weather-data-status > span { padding: 4px 9px; border: 1px solid rgba(124,214,171,.18); border-radius: 999px; color: #a7e8c9; background: rgba(76,196,139,.07); font-size: 11px; }
.weather-data-status > span.loading { color: #d7cdfd; border-color: rgba(185,170,244,.2); background: rgba(139,124,246,.08); }
.weather-data-status time { color: rgba(238,236,250,.48); }

@media (max-width: 720px) {
  .weather-page-heading { align-items: flex-start; flex-direction: column; }
}
</style>
