<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElAlert, ElButton, ElEmpty, ElSkeleton } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'
import { useConfigStore } from '@/stores/configStore'
import { useWeatherStore } from '@/stores/weatherStore'

defineOptions({ name: 'WeatherDetailView' })

const route = useRoute()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()

const cityId = computed(() => String(route.params.cityId ?? ''))
const city = computed(() => weatherStore.weatherList.find((item) => item.id === cityId.value) ?? null)
const detail = computed(() => weatherStore.detailByCityId?.[cityId.value] ?? null)
const current = computed(() => ({ ...city.value, ...detail.value?.current }))
const sunInfo = computed(() => ({
  ...(city.value ? weatherStore.sunTimesByCity[city.value.id] : {}),
  ...detail.value?.sun,
}))
const sourceLabel = computed(() => ({
  openweathermap: 'OPENWEATHER · LIVE API',
  'open-meteo': 'OPEN-METEO · FALLBACK API',
  mock: 'STELLA · SAVED DATA',
}[detail.value?.source] ?? 'WEATHER DETAIL'))

async function loadRouteCity({ force = false } = {}) {
  if (!city.value) return
  weatherStore.selectCity(city.value)
  await weatherStore.fetchCityDetail(city.value, { force })
}

onMounted(loadRouteCity)
watch(cityId, () => loadRouteCity())
</script>

<template>
  <section v-if="city" class="page content-page weather-detail-page">
    <div class="detail-navigation">
      <RouterLink to="/weather"><span>←</span> 지역별 날씨</RouterLink>
      <RouterLink to="/weather/favorites">즐겨찾기 지역 <span>★</span></RouterLink>
    </div>

    <PageTitle
      eyebrow="LOCAL WEATHER DETAIL"
      :title="`${city.name}의 하늘을\n자세히 살펴볼게요`"
      :description="`${city.area}의 현재 날씨, 공기질과 5일 예보를 API 계층에서 가져옵니다.`"
    />

    <ElAlert
      v-if="detail?.warning"
      class="api-warning"
      type="warning"
      :closable="false"
      show-icon
      :title="detail.warning"
    />
    <ElAlert
      v-else-if="weatherStore.error"
      class="api-warning"
      type="error"
      :closable="false"
      show-icon
      :title="weatherStore.error"
    />

    <article class="current-detail glass-card">
      <div class="current-symbol">{{ current.icon }}</div>
      <div class="current-copy">
        <small>{{ sourceLabel }}</small>
        <h2>{{ city.name }} · {{ current.status }}</h2>
        <p>
          {{ detail?.isFallback
            ? '외부 API 일부가 지연되어 사용할 수 있는 데이터와 저장된 기본값을 합쳐 표시합니다.'
            : '현재 관측값과 예보 데이터를 날씨 Store의 도시별 캐시에서 표시합니다.' }}
        </p>
      </div>
      <strong>{{ configStore.formatTemperature(current.temp) }}</strong>
      <dl>
        <div><dt>체감온도</dt><dd>{{ configStore.formatTemperature(current.feels) }}</dd></div>
        <div><dt>습도</dt><dd>{{ current.humidity }}%</dd></div>
        <div><dt>강수확률</dt><dd>{{ current.rain }}%</dd></div>
        <div><dt>가시거리</dt><dd>{{ current.visibility }}</dd></div>
        <div><dt>별 관측</dt><dd>{{ current.skyScore }}점</dd></div>
        <div><dt>일출·일몰</dt><dd>{{ sunInfo.sunrise || '--:--' }} · {{ sunInfo.sunset || '--:--' }}</dd></div>
      </dl>
    </article>

    <section class="detail-fact-grid">
      <article class="glass-card">
        <small>01 · AIR QUALITY</small>
        <h3>공기질 {{ detail?.airQuality?.label ?? current.dust ?? '확인 중' }}</h3>
        <p>PM2.5 {{ detail?.airQuality?.pm25 ?? '-' }} · PM10 {{ detail?.airQuality?.pm10 ?? '-' }} μg/m³</p>
      </article>
      <article class="glass-card">
        <small>02 · OBSERVATION</small>
        <h3>밤하늘 관측 {{ current.skyScore }}점</h3>
        <p>{{ city.tip }}</p>
      </article>
      <article class="glass-card">
        <small>03 · CONSTELLATION</small>
        <h3>{{ city.constellation }}</h3>
        <p>{{ city.myth }}</p>
      </article>
    </section>

    <section v-if="detail?.hourly?.length" class="route-forecast glass-card">
      <header>
        <div><small>HOURLY WEATHER</small><h2>시간대별 날씨</h2></div>
        <span>OpenWeather 3시간 간격 예보</span>
      </header>
      <div class="hourly-list">
        <article v-for="hour in detail.hourly.slice(0, 12)" :key="hour.timestamp">
          <small>{{ hour.timeLabel }}</small>
          <span>{{ hour.icon }}</span>
          <strong>{{ configStore.formatTemperature(hour.temp) }}</strong>
          <p>비 {{ hour.rainProbability }}%</p>
        </article>
      </div>

      <header class="weekly-title">
        <div><small>5-DAY FORECAST</small><h2>날짜별 예보</h2></div>
        <span>최저·최고 기온과 강수확률</span>
      </header>
      <div class="weekly-list">
        <article v-for="day in detail.daily" :key="day.date">
          <small>{{ day.dateLabel }}</small>
          <span>{{ day.icon }}</span>
          <strong>{{ day.status }}</strong>
          <p>{{ configStore.formatTemperature(day.minTemp) }} / {{ configStore.formatTemperature(day.maxTemp) }}</p>
          <b>강수 {{ day.rainProbability }}%</b>
        </article>
      </div>
    </section>

    <div v-else-if="weatherStore.loading" class="detail-loading glass-card">
      <ElSkeleton :rows="6" animated />
    </div>

    <div v-else class="detail-empty glass-card">
      <ElEmpty description="상세 예보를 아직 불러오지 못했어요.">
        <ElButton type="primary" @click="loadRouteCity({ force: true })">다시 불러오기</ElButton>
      </ElEmpty>
    </div>
  </section>

  <section v-else class="page content-page unknown-city">
    <ElEmpty description="주소에 해당하는 도시가 없어요.">
      <RouterLink class="stella-button" to="/weather">지역 목록으로 돌아가기</RouterLink>
    </ElEmpty>
  </section>
</template>

<style scoped>
.weather-detail-page { padding-top: 5vh; }
.detail-navigation { display: flex; justify-content: space-between; margin-bottom: 42px; }
.detail-navigation a { display: flex; gap: 8px; align-items: center; color: var(--stella-muted); font-size: 11px; text-decoration: none; }
.detail-navigation a:hover { color: white; }
.api-warning { margin-top: 30px; }
.current-detail { display: grid; grid-template-columns: 76px minmax(0,1fr) auto; gap: 20px; align-items: center; margin-top: 42px; padding: 30px; }
.current-symbol { display: grid; place-items: center; width: 68px; height: 68px; border: 1px solid var(--stella-line); border-radius: 50%; color: #dfd4ff; font-size: 33px; }
.current-copy small,.route-forecast header small { color: #c9bbff; font-size: 11px; letter-spacing: .13em; }
.current-copy h2 { margin: 7px 0 5px; font-family: 'Gmarket Sans',sans-serif; font-size: 24px; font-weight: 400; }
.current-copy p { margin: 0; color: var(--stella-muted); font-size: 14px; line-height: 1.75; }
.current-detail > strong { font-size: 43px; font-weight: 300; white-space: nowrap; }
.current-detail dl { display: grid; grid-column: 1 / -1; grid-template-columns: repeat(6,1fr); margin: 8px 0 0; border-top: 1px solid rgba(255,255,255,.1); }
.current-detail dl div { padding: 18px 12px 2px; border-right: 1px solid rgba(255,255,255,.08); }
.current-detail dl div:last-child { border-right: 0; }
.current-detail dt { color: rgba(238,236,250,.6); font-size: 12px; }
.current-detail dd { margin: 7px 0 0; font-size: 14px; }
.detail-fact-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin-top: 12px; }
.detail-fact-grid article { min-height: 145px; padding: 22px; }
.detail-fact-grid small { color: #a99be4; font-size: 11px; }
.detail-fact-grid h3 { margin: 8px 0 0; color: #cfc5f8; font-size: 13px; }
.detail-fact-grid p { margin-top: 8px; color: var(--stella-muted); font-size: 14px; line-height: 1.75; }
.route-forecast { margin-top: 12px; padding: 30px; }
.route-forecast header { display: flex; align-items: end; justify-content: space-between; gap: 20px; }
.route-forecast header h2 { margin: 6px 0 0; font-family: 'Gmarket Sans',sans-serif; font-size: 23px; font-weight: 400; }
.route-forecast header > span { color: rgba(238,236,250,.58); font-size: 12px; }
.hourly-list { display: grid; grid-template-columns: repeat(12,minmax(72px,1fr)); gap: 6px; margin-top: 18px; overflow-x: auto; padding-bottom: 7px; }
.hourly-list article,.weekly-list article { display: grid; place-items: center; padding: 13px 6px; border: 1px solid rgba(255,255,255,.07); border-radius: 13px; background: rgba(255,255,255,.025); text-align: center; }
.hourly-list small,.weekly-list small { color: rgba(238,236,250,.58); font-size: 11px; }
.hourly-list span,.weekly-list article > span { margin: 8px 0 5px; font-size: 20px; }
.hourly-list strong { font-size: 14px; }
.hourly-list p,.weekly-list p { margin: 5px 0 0; color: rgba(238,236,250,.56); font-size: 11px; }
.weekly-title { margin-top: 34px; }
.weekly-list { display: grid; grid-template-columns: repeat(5,1fr); gap: 7px; margin-top: 16px; }
.weekly-list strong { max-width: 100%; overflow: hidden; font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.weekly-list b { margin-top: 5px; color: #b9aaff; font-size: 11px; }
.detail-loading,.detail-empty { margin-top: 12px; padding: 30px; }
.unknown-city { display: grid; place-items: center; }
@media (max-width: 800px) {
  .current-detail { grid-template-columns: 58px 1fr; padding: 22px; }
  .current-symbol { width: 54px; height: 54px; }
  .current-detail > strong { grid-column: 1 / -1; font-size: 35px; }
  .current-detail dl { grid-template-columns: repeat(2,1fr); }
  .current-detail dl div { border-bottom: 1px solid rgba(255,255,255,.07); }
  .detail-fact-grid { grid-template-columns: 1fr; }
  .route-forecast { padding: 22px 16px; }
  .route-forecast header { align-items: flex-start; flex-direction: column; gap: 7px; }
  .weekly-list { grid-template-columns: repeat(2,1fr); }
}
</style>
