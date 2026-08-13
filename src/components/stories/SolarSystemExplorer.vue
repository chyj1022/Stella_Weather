<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  astronomyStore,
} = useStellaExperience()
</script>

<template>
<section class="solar-explorer-section glass-card" aria-labelledby="solar-explorer-title">
          <div class="solar-explorer-heading">
            <div>
              <small>NASA EYES · SOLAR SYSTEM</small>
              <h2 id="solar-explorer-title">태양계를 움직이며 탐험하세요</h2>
              <p>행성을 선택하면 크기부터 이름의 기원, 위성과 탐사선 이야기까지 한눈에 펼쳐져요.</p>
            </div>
            <a href="https://eyes.nasa.gov/apps/solar-system/#/home" target="_blank" rel="noopener noreferrer">NASA Eyes에서 실제 궤도 보기 <span>↗</span></a>
          </div>

          <div class="solar-explorer-grid">
            <div class="solar-orbit-stage" aria-label="움직이는 태양계 행성 모형">
              <div class="solar-stage-copy">
                <span>{{ astronomyStore.solarSystemPlaying ? 'TIME-LAPSE ORBIT MODEL' : 'REAL-TIME HELIOCENTRIC POSITION' }}</span>
                <small>{{ astronomyStore.solarSystemPlaying ? '실제 공전주기 비율 · 지구 1년을 3초로 압축' : `${astronomyStore.visiblePlanet.timeLabel} 기준 · 1분마다 현재 위치 갱신` }}</small>
              </div>
              <div class="solar-motion-controls" aria-label="태양계 위치 표시 모드">
                <button type="button" :class="{ active: !astronomyStore.solarSystemPlaying }" @click="astronomyStore.solarSystemPlaying = false">현재 위치</button>
                <button type="button" :class="{ active: astronomyStore.solarSystemPlaying }" @click="astronomyStore.solarSystemPlaying = true">움직임 보기</button>
              </div>
              <button
                type="button"
                class="solar-sun"
                :class="{ selected: astronomyStore.selectedSolarPlanetId === 'sun' }"
                aria-label="태양 정보 보기"
                :aria-pressed="astronomyStore.selectedSolarPlanetId === 'sun'"
                @click.stop="astronomyStore.selectSolarPlanet('sun')"
              ><i></i><em>태양</em></button>
              <div
                v-for="planet in astronomyStore.solarSystemPlanets"
                :key="planet.id"
                class="solar-orbit"
                :class="[`orbit-${planet.id}`, { selected: astronomyStore.selectedSolarPlanetId === planet.id, simulating: astronomyStore.solarSystemPlaying }]"
                :style="astronomyStore.getSolarOrbitStyle(planet)"
              >
                <button
                  type="button"
                  class="solar-orbit-planet"
                  :class="[planet.visualClass, { selected: astronomyStore.selectedSolarPlanetId === planet.id, simulating: astronomyStore.solarSystemPlaying }]"
                  :aria-label="`${planet.name} 정보 보기`"
                  :aria-pressed="astronomyStore.selectedSolarPlanetId === planet.id"
                  @click.stop="astronomyStore.selectSolarPlanet(planet.id)"
                >
                  <span class="solar-planet-sphere"><i></i></span>
                  <em>{{ planet.name }}</em>
                </button>
              </div>
              <div class="asteroid-belt" aria-hidden="true"><i v-for="index in 22" :key="`asteroid-${index}`"></i></div>
              <p class="solar-click-guide">행성을 직접 눌러 자세히 살펴보세요</p>
            </div>

            <Transition name="planet-focus" mode="out-in">
              <article :key="astronomyStore.selectedSolarPlanet.id" class="solar-planet-detail">
                <div class="solar-detail-top">
                  <div class="solar-detail-visual" :class="astronomyStore.selectedSolarPlanet.visualClass" aria-hidden="true">
                    <span v-if="astronomyStore.selectedSolarPlanet.id === 'sun'" class="solar-detail-sun"></span>
                    <span v-else class="solar-planet-sphere"><i></i></span>
                    <div class="solar-visual-orbit"></div>
                  </div>
                  <div class="solar-detail-title">
                    <small>{{ astronomyStore.selectedSolarPlanet.order }} · {{ astronomyStore.selectedSolarPlanet.english }}</small>
                    <h3>{{ astronomyStore.selectedSolarPlanet.name }}</h3>
                    <p>{{ astronomyStore.selectedSolarPlanet.composition }}</p>
                  </div>
                </div>

                <dl class="solar-spec-grid">
                  <div><dt>지름</dt><dd>{{ astronomyStore.selectedSolarPlanet.diameter }}</dd></div>
                  <div><dt>하루</dt><dd>{{ astronomyStore.selectedSolarPlanet.day }}</dd></div>
                  <div><dt>공전</dt><dd>{{ astronomyStore.selectedSolarPlanet.year }}</dd></div>
                </dl>

                <div class="solar-story-list">
                  <section><span>01</span><div><h4>태어난 이야기</h4><p>{{ astronomyStore.selectedSolarPlanet.formation }}</p></div></section>
                  <section><span>02</span><div><h4>이름의 기원</h4><p>{{ astronomyStore.selectedSolarPlanet.origin }}</p></div></section>
                  <section><span>03</span><div><h4>위성 · 탐사선</h4><p>{{ astronomyStore.selectedSolarPlanet.satellites }}</p></div></section>
                  <section><span>04</span><div><h4>주변 작은 천체</h4><p>{{ astronomyStore.selectedSolarPlanet.smallBodies }}</p></div></section>
                </div>

                <a class="solar-detail-link" :href="astronomyStore.selectedSolarPlanet.source" target="_blank" rel="noopener noreferrer">
                  NASA에서 {{ astronomyStore.selectedSolarPlanet.name }} 상세정보 보기 <span>↗</span>
                </a>
              </article>
            </Transition>
          </div>
        </section>
</template>
