<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  weatherStore,
  openDetail,
  moonLightPath,
  configStore,
} = useStellaExperience()
</script>

<template>
<aside class="now-card glass-card interactive-card" role="button" tabindex="0" @click="openDetail('observation')" @keydown.enter="openDetail('observation')">
          <div class="card-label-row">
            <span class="card-label">NOW IN {{ weatherStore.selectedCity.name.toUpperCase() }}</span>
            <span class="live-dot">LIVE</span>
          </div>
          <div class="temperature-row">
            <div class="now-moon-icon" aria-hidden="true">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <radialGradient id="moon-now-light" cx="30%" cy="26%" r="78%">
                    <stop offset="0" stop-color="#fffef2" />
                    <stop offset=".52" stop-color="#dedcc9" />
                    <stop offset="1" stop-color="#989789" />
                  </radialGradient>
                  <clipPath id="moon-now-phase"><path :d="moonLightPath" /></clipPath>
                </defs>
                <circle class="moon-disk-shadow" cx="50" cy="50" r="40" />
                <path class="moon-lit-surface" :d="moonLightPath" fill="url(#moon-now-light)" />
                <g class="moon-craters" clip-path="url(#moon-now-phase)">
                  <circle cx="35" cy="34" r="5" /><circle cx="65" cy="58" r="7" /><circle cx="43" cy="67" r="4" />
                </g>
              </svg>
            </div>
            <strong>{{ configStore.formatTemperature(weatherStore.selectedCity.temp) }}</strong>
            <div class="temperature-condition">
              <b>{{ weatherStore.selectedCity.status }}</b>
              <span>체감 {{ configStore.formatTemperature(weatherStore.selectedCity.feels) }}</span>
            </div>
          </div>
          <div class="metric-grid">
            <div><span>습도</span><b>{{ weatherStore.selectedCity.humidity }}%</b></div>
            <div><span>강수</span><b>{{ weatherStore.selectedCity.rain }}%</b></div>
            <div><span>미세먼지</span><b>{{ weatherStore.selectedCity.dust }}</b></div>
            <div><span>가시거리</span><b>{{ weatherStore.selectedCity.visibility }}</b></div>
          </div>
          <div class="sun-cycle">
            <div class="sun-cycle-labels">
              <span>☀ {{ weatherStore.sunInfo.sunrise }} 일출</span>
              <span>일몰 {{ weatherStore.sunInfo.sunset }} ◐</span>
            </div>
            <div class="sun-arc"><i :style="{ left: `${weatherStore.sunInfo.daylightPercent}%` }"></i></div>
            <div class="day-night-length">
              <span>낮 <b>{{ weatherStore.sunInfo.day }}</b></span>
              <span>밤 <b>{{ weatherStore.sunInfo.night }}</b></span>
            </div>
          </div>
          <div class="sky-score">
            <div><span>오늘의 별 관측 지수</span><b>{{ weatherStore.selectedCity.skyScore }} / 100</b></div>
            <div class="score-track"><i :style="{ width: `${weatherStore.selectedCity.skyScore}%` }"></i></div>
          </div>
        </aside>
</template>

