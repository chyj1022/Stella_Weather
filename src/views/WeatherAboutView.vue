<script setup>
import PageTitle from '@/components/common/PageTitle.vue'

defineOptions({ name: 'WeatherAboutView' })

const layers = [
  {
    number: '01',
    title: 'View · Component',
    text: '각 Route View가 페이지 상태와 조합을 맡고, SearchBar·WeatherCard 같은 컴포넌트는 props와 emits로 통신합니다.',
  },
  {
    number: '02',
    title: 'Pinia Store',
    text: '여러 화면이 공유하는 선택 도시, 날씨 캐시, 온도 단위, 즐겨찾기와 사용자 설정만 Store에서 관리합니다.',
  },
  {
    number: '03',
    title: 'API · Mapper',
    text: 'Axios Service가 HTTP를 담당하고 Mapper가 서로 다른 응답을 같은 데이터 모양으로 바꿉니다.',
  },
]

const sources = [
  { label: '현재 날씨·5일 예보·공기질', value: 'OpenWeatherMap', tone: 'primary' },
  { label: '장애 시 보조 예보·공기질', value: 'Open-Meteo', tone: 'fallback' },
  { label: 'API를 모두 사용할 수 없을 때', value: '과제용 Mock', tone: 'mock' },
]
</script>

<template>
  <section class="page content-page about-page">
    <PageTitle
      eyebrow="ABOUT STELLA ARCHITECTURE"
      :title="'날씨와 별을 연결한\nVue 실전 구조'"
      description="강의의 Mockup부터 Component, Router, Pinia, Axios, 외부 UI와 배포까지 한 프로젝트에서 확인할 수 있어요."
    />

    <section class="architecture-grid" aria-label="프로젝트 계층">
      <article v-for="layer in layers" :key="layer.number" class="glass-card">
        <small>{{ layer.number }}</small>
        <h2>{{ layer.title }}</h2>
        <p>{{ layer.text }}</p>
      </article>
    </section>

    <section class="data-flow glass-card" aria-labelledby="data-flow-title">
      <div>
        <small>RESILIENT DATA FLOW</small>
        <h2 id="data-flow-title">한 API의 실패가 전체 화면을 막지 않아요</h2>
        <p>기본 도시 데이터는 즉시 표시하고, 실시간 응답이 도착하면 Store가 갱신합니다. 상세 결과는 도시별로 10분간 캐시합니다.</p>
      </div>
      <ol>
        <li v-for="source in sources" :key="source.value" :class="source.tone">
          <span>{{ source.label }}</span>
          <strong>{{ source.value }}</strong>
        </li>
      </ol>
    </section>

    <section class="about-actions">
      <RouterLink class="stella-button" to="/weather">실제 날씨 화면 보기 →</RouterLink>
      <RouterLink class="stella-button secondary" to="/labs/axios-crud">Axios CRUD 실습 보기 →</RouterLink>
    </section>
  </section>
</template>

<style scoped>
.architecture-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 46px; }
.architecture-grid article { padding: 28px; }
.architecture-grid small,.data-flow small { color: #aa9be9; font-size: 9px; letter-spacing: .16em; }
.architecture-grid h2 { margin: 12px 0 10px; font-family: 'Gmarket Sans', sans-serif; font-size: 19px; font-weight: 400; }
.architecture-grid p,.data-flow p { margin: 0; color: var(--stella-muted); font-size: 12px; line-height: 1.75; }
.data-flow { display: grid; grid-template-columns: .85fr 1.15fr; gap: 52px; align-items: center; margin-top: 14px; padding: 34px; }
.data-flow h2 { margin: 8px 0 11px; font-family: 'Gmarket Sans', sans-serif; font-size: 25px; font-weight: 400; }
.data-flow ol { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.data-flow li { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 13px 15px; border: 1px solid rgba(255,255,255,.08); border-radius: 13px; background: rgba(255,255,255,.025); }
.data-flow li span { color: var(--stella-muted); font-size: 10px; }
.data-flow li strong { color: #d8d0fa; font-size: 11px; }
.data-flow li.primary strong { color: #aee6ca; }
.data-flow li.fallback strong { color: #b8d5ff; }
.data-flow li.mock strong { color: #dcc7a6; }
.about-actions { display: flex; gap: 10px; justify-content: center; margin-top: 30px; }
.stella-button.secondary { border-color: rgba(255,255,255,.14); background: rgba(255,255,255,.035); }
@media (max-width: 820px) {
  .architecture-grid,.data-flow { grid-template-columns: 1fr; }
  .data-flow { gap: 30px; }
}
@media (max-width: 540px) {
  .architecture-grid article,.data-flow { padding: 22px; }
  .about-actions { align-items: stretch; flex-direction: column; }
}
</style>
