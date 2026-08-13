<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  zodiacConstellation,
  zodiac,
  birthday,
  weatherStore,
} = useStellaExperience()
</script>

<template>
<div class="page-title centered">
          <p class="eyebrow"><span></span>YOUR DAILY CONSTELLATION<span></span></p>
          <div class="zodiac-constellation-art large" aria-hidden="true">
            <svg viewBox="0 0 100 80">
              <line
                v-for="(line, index) in zodiacConstellation.lines"
                :key="`fortune-line-${index}`"
                :x1="zodiacConstellation.stars[line[0]][0]"
                :y1="zodiacConstellation.stars[line[0]][1]"
                :x2="zodiacConstellation.stars[line[1]][0]"
                :y2="zodiacConstellation.stars[line[1]][1]"
                class="zodiac-line"
              />
              <g
                v-for="(star, index) in zodiacConstellation.stars"
                :key="`fortune-star-${index}`"
                :class="{ 'major-star': star[2] >= 2.5 }"
              >
                <circle class="zodiac-halo" :cx="star[0]" :cy="star[1]" :r="star[2] * 3.5" />
                <circle class="zodiac-star" :cx="star[0]" :cy="star[1]" :r="star[2]" />
              </g>
            </svg>
            <span>{{ zodiac.name }}</span>
          </div>
          <h1><span>{{ zodiac.name }}, 오늘의 우주는</span><em>천천히 답해도 괜찮다고 말해요</em></h1>
          <p>{{ birthday }} 생 · {{ weatherStore.todayLabel }}의 운세</p>
        </div>
</template>

