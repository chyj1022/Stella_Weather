<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  openDetail,
  moonLightPath,
  moonInfo,
  weatherStore,
} = useStellaExperience()
</script>

<template>
<section class="moon-strip glass-card full-width interactive-card" role="button" tabindex="0" @click="openDetail('moon')" @keydown.enter="openDetail('moon')">
          <div class="moon-icon" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <defs>
                <radialGradient id="moon-home-light" cx="32%" cy="28%" r="78%">
                  <stop offset="0" stop-color="#fffef0" />
                  <stop offset=".58" stop-color="#dfddca" />
                  <stop offset="1" stop-color="#aaa997" />
                </radialGradient>
                <clipPath id="moon-home-phase"><path :d="moonLightPath" /></clipPath>
              </defs>
              <circle class="moon-disk-shadow" cx="50" cy="50" r="40" />
              <path class="moon-lit-surface" :d="moonLightPath" fill="url(#moon-home-light)" />
              <g class="moon-craters" clip-path="url(#moon-home-phase)">
                <circle cx="35" cy="34" r="5" /><circle cx="61" cy="28" r="3" />
                <circle cx="67" cy="57" r="7" /><circle cx="39" cy="66" r="4" />
              </g>
            </svg>
          </div>
          <div class="moon-copy">
            <span>MOON PHASE · {{ moonInfo.phaseName }} · {{ moonInfo.directionLabel }}</span>
            <h2>오늘의 달은 {{ moonInfo.illumination }}% 빛나고 있어요</h2>
            <p>{{ moonInfo.recommendation }}</p>
          </div>
          <div class="moon-tip">
            <span>관측 팁</span>
            <p>{{ weatherStore.selectedCity.tip }}</p>
          </div>
        </section>
</template>

