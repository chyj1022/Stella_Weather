<script setup>
import { computed, ref } from 'vue'
import { useStellaExperience } from '@/composables/stellaExperienceContext'
import { useObservationPlanner } from '@/composables/useObservationPlanner'
import { matchesKoreanKeyword } from '@/utils/koreanSearch'

const experience = useStellaExperience()
const { weatherStore } = experience
const {
  plannerMode,
  plannerDate,
  plannerDateMin,
  plannerDateMax,
  plannerCityId,
  plannerLoading,
  runObservationPlanner,
  plannerError,
  plannerResult,
} = useObservationPlanner(experience)

const plannerCityQuery = ref('')
const filteredPlannerCities = computed(() => {
  const cities = weatherStore.weatherList.filter((city) => city.id.startsWith('city_'))
  const keyword = plannerCityQuery.value.trim()
  if (!keyword) return cities

  return cities.filter((city) => matchesKoreanKeyword(
    [city.name, city.area, city.province, `${city.name} ${city.area} ${city.province}`],
    keyword,
  ))
})

function filterPlannerCities(query) {
  plannerCityQuery.value = query
}
</script>

<template>
<section class="observation-planner glass-card full-width">
          <header class="planner-heading">
            <div>
              <small>NEXT BEST STARGAZING</small>
              <h2>다음 별 보기 좋은 순간을 찾아드려요</h2>
              <p>날짜를 기준으로 장소를 비교하거나, 위치를 기준으로 오늘부터 다음 16일의 밤을 종합 비교합니다.</p>
            </div>
            <span class="planner-threshold">추천 기준 <b>90점 이상</b></span>
          </header>

          <div class="planner-controls">
            <div class="planner-mode" aria-label="추천 기준 선택">
              <button type="button" :class="{ active: plannerMode === 'date' }" @click="plannerMode = 'date'">날짜로 장소 찾기</button>
              <button type="button" :class="{ active: plannerMode === 'location' }" @click="plannerMode = 'location'">위치로 날짜 찾기</button>
            </div>
            <label v-if="plannerMode === 'date'">
              <span>관측 날짜</span>
              <input v-model="plannerDate" type="date" :min="plannerDateMin" :max="plannerDateMax" />
            </label>
            <label v-else>
              <span>관측 위치</span>
              <el-select
                v-model="plannerCityId"
                class="planner-city-select"
                filterable
                placeholder="도시·구군·시도 검색"
                no-match-text="일치하는 지역이 없어요"
                no-data-text="지역 정보가 없어요"
                popper-class="planner-city-popper"
                :filter-method="filterPlannerCities"
                @visible-change="plannerCityQuery = ''"
              >
                <el-option
                  v-for="city in filteredPlannerCities"
                  :key="city.id"
                  :label="`${city.name} · ${city.area} · ${city.province}`"
                  :value="city.id"
                />
              </el-select>
            </label>
            <button class="planner-submit" type="button" :disabled="plannerLoading" @click="runObservationPlanner">
              {{ plannerLoading ? '예보 비교 중…' : '최적 조건 찾기' }} <span>→</span>
            </button>
          </div>

          <p v-if="plannerError" class="planner-error">{{ plannerError }}</p>
          <div v-if="plannerResult" class="planner-result">
            <article class="planner-best">
              <div class="planner-score-orbit" :class="plannerResult.candidate.best.grade.tone">
                <strong>{{ plannerResult.candidate.best.score }}</strong><span>/ 100</span>
              </div>
              <div>
                <small>{{ plannerResult.title }}</small>
                <h3>{{ plannerResult.candidate.city.name }} · {{ plannerResult.candidate.city.area }} · {{ plannerResult.candidate.best.dateKey }} {{ plannerResult.candidate.best.hour }}</h3>
                <span class="planner-source">{{ plannerResult.source }}</span>
                <p v-if="plannerResult.candidate.observatory">
                  추천 장소: {{ plannerResult.candidate.observatory.name }} · {{ plannerResult.candidate.observatory.address }}
                </p>
                <p v-else>{{ plannerResult.candidate.city.area }}에서 조명이 적고 시야가 트인 장소를 선택하세요.</p>
                <span class="planner-grade" :class="plannerResult.candidate.best.grade.tone">{{ plannerResult.candidate.best.grade.label }}</span>
                <p v-if="plannerResult.candidate.best.score < 90" class="planner-caution">90점 이상인 후보가 없어 가장 높은 조건을 참고용으로 표시합니다.</p>
              </div>
            </article>
            <div class="planner-score-details">
              <span>구름 <b>{{ plannerResult.candidate.best.cloud ?? '—' }}{{ plannerResult.candidate.best.cloud == null ? '' : '%' }}</b></span>
              <span>강수 <b>{{ plannerResult.candidate.best.rain }}%</b></span>
              <span>가시거리 <b>{{ plannerResult.candidate.best.visibility }}km</b></span>
              <span>바람 <b>{{ plannerResult.candidate.best.wind ?? '—' }}{{ plannerResult.candidate.best.wind == null ? '' : 'km/h' }}</b></span>
            </div>
            <div v-if="plannerResult.alternatives.length" class="planner-alternatives">
              <small>추천 순위</small>
              <article v-for="(alternative, index) in plannerResult.alternatives" :key="`${alternative.city.id}-${alternative.best.dateKey}-${alternative.best.hour}`">
                <em>{{ index + 2 }}</em>
                <span>{{ alternative.city.name }} · {{ alternative.city.area }}</span>
                <b>{{ alternative.best.dateKey }} {{ alternative.best.hour }}</b>
                <strong>{{ alternative.best.score }}점</strong>
              </article>
            </div>
          </div>
        </section>
</template>

<style scoped>
.planner-city-select { width: 100%; }
.planner-city-select :deep(.el-select__wrapper) { min-height: 46px; padding: 0 14px; border: 1px solid rgba(255,255,255,.12); border-radius: 11px; background: #111429; box-shadow: none; }
.planner-city-select :deep(.el-select__wrapper:hover),.planner-city-select :deep(.el-select__wrapper.is-focused) { border-color: rgba(183,165,247,.58); box-shadow: 0 0 0 3px rgba(147,126,224,.08); }
.planner-city-select :deep(.el-select__selected-item),.planner-city-select :deep(.el-select__input) { color: #f6f3ff; font-size: 14px; }
.planner-city-select :deep(.el-select__placeholder) { color: rgba(230,224,250,.48); }
</style>
