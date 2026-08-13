<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  weatherStore,
  starField,
  visibleSky,
  seasonLabel,
  meteor,
  catchMeteor,
  missMeteor,
} = useStellaExperience()
</script>

<template>
  <div class="sky-canvas" aria-hidden="true">
    <div class="nebula-glow nebula-one"></div>
    <div class="nebula-glow nebula-two"></div>
    <span
      v-for="star in starField"
      :key="star.id"
      class="sky-star"
      :class="{ bright: star.bright, warm: star.warm }"
      :style="{
        left: `${star.x}%`,
        top: `${star.y}%`,
        width: `${star.size}px`,
        height: `${star.size}px`,
        opacity: star.opacity,
        animationDelay: `${star.delay}s`,
        animationDuration: `${star.duration}s`,
      }"
    ></span>
    <div
      v-for="constellation in visibleSky"
      :key="`${weatherStore.selectedCityId}-${constellation.name}`"
      class="constellation-group"
      :style="{
        left: `${constellation.left}%`,
        top: `${constellation.top}%`,
        transform: `rotate(${constellation.rotate}deg)`,
      }"
    >
      <svg viewBox="0 0 100 75" role="presentation">
        <polyline :points="constellation.points.map((point) => point.join(',')).join(' ')" />
        <circle
          v-for="(point, index) in constellation.points"
          :key="index"
          :cx="point[0]"
          :cy="point[1]"
          :r="index % 3 === 0 ? 1.7 : 1.05"
        />
      </svg>
      <span>{{ constellation.name }}</span>
    </div>
    <p class="sky-caption">
      {{ weatherStore.todayLabel }} · {{ weatherStore.selectedCity.name }} · {{ seasonLabel }}철 밤하늘
    </p>
  </div>

  <button
    v-if="meteor.visible"
    :key="meteor.id"
    class="shooting-star"
    type="button"
    aria-label="별똥별 잡기"
    :style="{
      '--meteor-top': `${meteor.top}%`,
      '--meteor-left': `${meteor.left}%`,
      '--meteor-x': `${meteor.travelX}vw`,
      '--meteor-y': `${meteor.travelY}vh`,
      '--meteor-angle': `${meteor.angle}deg`,
      '--meteor-length': `${meteor.length}px`,
      '--meteor-glow': meteor.glow,
      '--meteor-duration': `${meteor.duration}s`,
    }"
    @click.stop="catchMeteor"
    @animationend="missMeteor"
  >
    <span></span>
  </button>
</template>
