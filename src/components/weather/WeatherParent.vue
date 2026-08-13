<script setup>
import { computed, ref, watch, watchEffect } from 'vue'
import BaseDashboardCard from './BaseDashboardCard.vue'
import SearchBar from './SearchBar.vue'
import WeatherCard from './WeatherCard.vue'
import { useFavoriteStore } from '@/stores/favoriteStore'
import { matchesKoreanKeyword } from '@/utils/koreanSearch'

const props = defineProps({
  weatherList: {
    type: Array,
    required: true,
  },
  selectedCityId: {
    type: String,
    required: true,
  },
  sunTimesByCity: {
    type: Object,
    required: true,
  },
  detailMessage: {
    type: String,
    required: true,
  },
  stellariumUrl: {
    type: String,
    required: true,
  },
  selectedCityName: {
    type: String,
    required: true,
  },
  todayLabel: {
    type: String,
    required: true,
  },
  favoritesMode: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select-city', 'show-detail'])
const PAGE_SIZE = 8
const searchQuery = ref('')
const searchFeedback = ref('전체 지역을 표시하고 있어요.')
const selectedCityAnnouncement = ref('')
const currentPage = ref(1)
const favoriteStore = useFavoriteStore()

const filteredWeatherList = computed(() => {
  const keyword = searchQuery.value.trim()
  const matchedCities = keyword
    ? props.weatherList.filter((city) => matchesKoreanKeyword(
      [city.name, city.area, city.province, `${city.name} ${city.area} ${city.province}`],
      keyword,
    ))
    : props.weatherList

  return [...matchedCities].sort((cityA, cityB) => {
    const cityAFavorite = favoriteStore.hasFavorite(cityA.id)
    const cityBFavorite = favoriteStore.hasFavorite(cityB.id)
    return Number(cityBFavorite) - Number(cityAFavorite)
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredWeatherList.value.length / PAGE_SIZE)))
const paginatedWeatherList = computed(() => {
  const startIndex = (currentPage.value - 1) * PAGE_SIZE
  return filteredWeatherList.value.slice(startIndex, startIndex + PAGE_SIZE)
})
const suggestionList = computed(() => filteredWeatherList.value.slice(0, PAGE_SIZE))

// 선택 상태의 변화처럼 특정 원인이 있는 작업은 watch로 처리합니다.
watch(() => props.selectedCityId, (cityId, previousCityId) => {
  const selectedCity = props.weatherList.find((city) => city.id === cityId)
  if (selectedCity && cityId !== previousCityId) {
    selectedCityAnnouncement.value = `${selectedCity.name}이(가) 선택되었습니다.`
  }
  if (selectedCity && searchQuery.value && filteredWeatherList.value.length === 0) {
    searchQuery.value = selectedCity.name
  }
})

watch(searchQuery, () => {
  currentPage.value = 1
})

watch(() => filteredWeatherList.value.length, () => {
  currentPage.value = Math.min(currentPage.value, totalPages.value)
})

// 검색어와 computed 결과를 함께 읽는 파생 부수효과는 watchEffect로 묶습니다.
watchEffect(() => {
  const keyword = searchQuery.value.trim()
  searchFeedback.value = keyword
    ? `‘${keyword}’ 검색 결과 ${filteredWeatherList.value.length}개 · ${currentPage.value}/${totalPages.value} 페이지`
    : `전국 주요 지역 ${filteredWeatherList.value.length}개 · ${currentPage.value}/${totalPages.value} 페이지`
})

function toggleFavorite(city) {
  favoriteStore.toggle(city.id)
}

function selectSearchCity(city) {
  searchQuery.value = `${city.name} ${city.area}`
  currentPage.value = 1
  emit('select-city', city)
}
</script>

<template>
  <div class="weather-dashboard">
    <p class="sr-only" role="status" aria-live="polite">{{ selectedCityAnnouncement }}</p>
    <BaseDashboardCard variant="search">
      <SearchBar
        :current-query="searchQuery"
        :results="suggestionList"
        @update-query="searchQuery = $event"
        @select-city="selectSearchCity"
      >
        <template v-if="!favoritesMode" #action>
          <RouterLink class="favorite-route-link" to="/weather/favorites">
            <span>★ 즐겨찾기 지역</span><b>{{ favoriteStore.count }}</b><i>→</i>
          </RouterLink>
        </template>
      </SearchBar>
      <p class="search-feedback" role="status" aria-live="polite">{{ searchFeedback }}</p>
    </BaseDashboardCard>

    <BaseDashboardCard variant="list">
      <h2 class="sr-only">지역별 날씨 현황</h2>
      <div class="weather-list">
        <WeatherCard
          v-for="city in paginatedWeatherList"
          :key="city.id"
          :city-item="city"
          :sun-info="sunTimesByCity[city.id]"
          :selected="city.id === selectedCityId"
          :favorite="favoriteStore.hasFavorite(city.id)"
          @select-card="emit('select-city', $event)"
          @click-detail="emit('show-detail', $event)"
          @toggle-favorite="toggleFavorite"
        />
      </div>
      <p v-if="filteredWeatherList.length === 0" class="empty-result">
        일치하는 도시가 없어요.
      </p>
      <el-pagination
        v-if="filteredWeatherList.length > PAGE_SIZE"
        v-model:current-page="currentPage"
        class="weather-pagination"
        background
        layout="prev, pager, next"
        :page-size="PAGE_SIZE"
        :total="filteredWeatherList.length"
        aria-label="날씨 지역 페이지"
      />
      <template #footer>
        <div class="selection-notice">✦ {{ detailMessage }}</div>
      </template>
    </BaseDashboardCard>

    <a class="stellarium-link" :href="stellariumUrl" target="_blank" rel="noopener noreferrer">
      {{ selectedCityName }}의 {{ todayLabel }} 실제 밤하늘을 Stellarium에서 열기 <span>↗</span>
    </a>
  </div>
</template>

<style scoped>
.weather-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.favorite-route-link { display: flex; align-self: center; gap: 9px; align-items: center; justify-content: center; height: 58px; margin: 0; padding: 0 20px; border: 1px solid rgba(255,215,92,.2); border-radius: 16px; color: rgba(255,244,198,.8); background: rgba(255,203,60,.065); font-size: 11px; line-height: 1; text-decoration: none; white-space: nowrap; transition: .2s ease; }
.search-feedback { margin: 10px 0 19px; color: rgba(238,236,250,.48); font-size: 10px; }
.favorite-route-link b { display: grid; place-items: center; min-width: 20px; height: 20px; border-radius: 999px; color: #ffe082; background: rgba(255,211,76,.1); font-size: 9px; }
.favorite-route-link i { color: #b9aaff; font-style: normal; }
.favorite-route-link:hover { border-color: rgba(255,215,92,.42); color: white; background: rgba(255,203,60,.1); transform: translateY(-1px); }
.selection-notice { padding: 13px; border: 1px solid rgba(167,232,201,.16); border-radius: 14px; color: #a7e8c9; background: rgba(96,194,146,.08); font-size: 14px; text-align: center; }
.empty-result { padding: 48px 20px; border: 1px dashed rgba(255,255,255,.16); border-radius: 20px; color: rgba(238,236,250,.76); text-align: center; }
.weather-pagination { display: flex; justify-content: center; margin: 28px 0 4px; --el-pagination-bg-color: rgba(17,19,42,.82); --el-pagination-button-bg-color: rgba(17,19,42,.82); --el-pagination-hover-color: #f4edff; --el-pagination-text-color: rgba(238,236,250,.78); }
.weather-pagination :deep(.btn-prev), .weather-pagination :deep(.btn-next), .weather-pagination :deep(.el-pager li) { min-width: 38px; height: 38px; border: 1px solid rgba(255,255,255,.11); border-radius: 11px; font-size: 14px; }
.weather-pagination :deep(.el-pager li.is-active) { border-color: rgba(187,169,255,.62); color: #15152a; background: #d8ccff; }
.stellarium-link { display: flex; justify-content: space-between; margin-top: 10px; padding: 14px 16px; border: 1px solid rgba(255,255,255,.13); border-radius: 14px; color: rgba(238,236,250,.76); background: rgba(10,12,28,.5); font-size: 14px; text-decoration: none; }
.stellarium-link:hover { color: white; border-color: #8f80ce; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }

@media (max-width: 800px) {
  .weather-list { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .favorite-route-link { width: 100%; min-height: 46px; }
  .search-feedback { margin-top: 10px; }
}
</style>
