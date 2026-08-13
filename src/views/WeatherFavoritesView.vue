<script setup>
import { computed } from 'vue'
import WeatherDashboard from '@/components/weather/WeatherDashboard.vue'
import { useFavoriteStore } from '@/stores/favoriteStore'
import { useWeatherDashboard } from '@/composables/useWeatherDashboard'

defineOptions({ name: 'WeatherFavoritesView' })

const favoriteStore = useFavoriteStore()
const { weatherStore, dashboardProps, selectCity, openCityDetail } = useWeatherDashboard()

const favoriteWeatherList = computed(() => (
  weatherStore.weatherList.filter((city) => favoriteStore.hasFavorite(city.id))
))

const favoriteDashboardProps = computed(() => ({
  ...dashboardProps.value,
  weatherList: favoriteWeatherList.value,
}))
</script>

<template>
  <WeatherDashboard
    eyebrow="FAVORITE SKY WEATHER"
    :title="'자주 보는 하늘을\n한곳에 모았어요'"
    description="별표로 저장한 지역의 날씨와 관측 조건을 빠르게 비교해 보세요."
    v-bind="favoriteDashboardProps"
    favorites-mode
    @select-city="selectCity"
    @show-detail="openCityDetail"
  >
    <template #page-actions>
      <RouterLink class="all-regions-link" to="/weather">
        <span>←</span>
        <span><small>WEATHER HOME</small><b>전체 지역 보기</b></span>
      </RouterLink>
    </template>

    <section class="favorite-manager glass-card" aria-labelledby="favorite-manager-title">
      <div>
        <small>CHOOSE FAVORITE REGIONS</small>
        <h2 id="favorite-manager-title">지역별 즐겨찾기 선택</h2>
        <p>날씨 전체 객체가 아닌 도시 ID만 Store와 localStorage에 저장합니다.</p>
      </div>
      <div class="favorite-region-grid">
        <button
          v-for="city in weatherStore.weatherList"
          :key="`favorite-option-${city.id}`"
          type="button"
          :class="{ active: favoriteStore.hasFavorite(city.id) }"
          :aria-pressed="favoriteStore.hasFavorite(city.id)"
          @click="favoriteStore.toggle(city.id)"
        >
          <span>{{ favoriteStore.hasFavorite(city.id) ? '★' : '☆' }}</span>
          <b>{{ city.name }}</b>
          <small>{{ city.area }}</small>
        </button>
      </div>
    </section>

    <div v-if="favoriteWeatherList.length === 0" class="empty-favorites glass-card">
      <span>☆</span>
      <h2>저장한 지역이 아직 없어요</h2>
      <p>위 목록에서 원하는 지역을 선택하면 여기에 바로 표시됩니다.</p>
    </div>
  </WeatherDashboard>
</template>

<style scoped>
.all-regions-link { display: flex; gap: 12px; align-items: center; flex: 0 0 auto; min-width: 164px; padding: 12px 15px; border: 1px solid rgba(185,170,244,.25); border-radius: 15px; color: #f2efff; background: rgba(185,170,244,.07); text-decoration: none; transition: .2s ease; }
.all-regions-link > span:first-child { color: #c9bbff; font-size: 18px; }
.all-regions-link > span:last-child { display: grid; gap: 1px; }
.all-regions-link small { color: rgba(211,201,255,.54); font-size: 8px; letter-spacing: .12em; }
.all-regions-link b { font-size: 12px; }
.all-regions-link:hover { border-color: rgba(185,170,244,.48); background: rgba(185,170,244,.12); transform: translateX(-2px); }
.favorite-manager { margin-top: 38px; padding: 28px; }
.favorite-manager > div:first-child small { color: #c9bbff; font-size: 9px; letter-spacing: .14em; }
.favorite-manager h2 { margin: 8px 0 5px; font-family: 'Gmarket Sans',sans-serif; font-size: 22px; font-weight: 400; }
.favorite-manager p { margin: 0; color: var(--stella-muted); font-size: 12px; }
.favorite-region-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 9px; margin-top: 22px; }
.favorite-region-grid button { display: grid; grid-template-columns: 24px 1fr; gap: 2px 8px; align-items: center; min-width: 0; padding: 12px; border: 1px solid rgba(255,255,255,.1); border-radius: 13px; color: #f2efff; background: rgba(255,255,255,.025); text-align: left; cursor: pointer; transition: .2s ease; }
.favorite-region-grid button > span { grid-row: 1 / 3; color: rgba(238,232,255,.55); font-size: 18px; }
.favorite-region-grid button b { overflow: hidden; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.favorite-region-grid button small { overflow: hidden; color: rgba(238,236,250,.46); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.favorite-region-grid button:hover { border-color: rgba(255,220,105,.3); transform: translateY(-1px); }
.favorite-region-grid button.active { border-color: rgba(255,215,92,.38); background: rgba(255,203,60,.075); }
.favorite-region-grid button.active > span { color: #ffd75c; text-shadow: 0 0 9px rgba(255,211,76,.45); }
.empty-favorites { width: min(720px,100%); margin: 20px auto 0; padding: 30px 24px; text-align: center; }
.empty-favorites > span { color: #ffe082; font-size: 28px; }
.empty-favorites h2 { margin: 8px 0 6px; font-family: 'Gmarket Sans',sans-serif; font-size: 20px; }
.empty-favorites p { color: var(--stella-muted); font-size: 13px; }
@media (max-width: 800px) { .favorite-region-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media (max-width: 720px) { .all-regions-link { width: 100%; } }
@media (max-width: 480px) { .favorite-manager { padding: 20px; }.favorite-region-grid { grid-template-columns: 1fr; } }
</style>
