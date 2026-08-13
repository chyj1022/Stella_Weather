<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  weatherStore,
  moveTo,
} = useStellaExperience()
</script>

<template>
<div class="hero-copy">
          <p class="eyebrow"><span></span>{{ weatherStore.todayLabel }} · {{ weatherStore.selectedCity.name }}</p>
          <h1>오늘의 하늘이<br /><em>당신에게 건네는 이야기</em></h1>
          <p class="hero-description">
            날씨가 허락하는 만큼 가까워지는 별과 행성.<br />당신의 별자리와 오늘 밤의 하늘을 함께 읽어드려요.
          </p>
          <p class="meteor-hint"><span>☄</span> 가끔 밤하늘을 지나는 별똥별을 클릭해 보세요.</p>
          <div class="hero-actions">
            <button class="primary-button" type="button" @click="moveTo('stories')">
              오늘의 행성 보기 <span>→</span>
            </button>
            <button class="text-button" type="button" @click="moveTo('stories')">
              밤하늘 둘러보기 <span>↗</span>
            </button>
            <a class="text-button" :href="weatherStore.stellariumUrl" target="_blank" rel="noopener noreferrer">
              실제 하늘 보기 <span>↗</span>
            </a>
          </div>
        </div>
</template>

