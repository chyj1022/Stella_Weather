<script setup>
import CosmicStoryGrid from '@/components/stories/CosmicStoryGrid.vue'
import SolarSystemExplorer from '@/components/stories/SolarSystemExplorer.vue'
import WorldSkyExplorer from '@/components/stories/WorldSkyExplorer.vue'
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const { weatherStore } = useStellaExperience()
</script>

<template>
  <section class="page content-page">
    <div class="page-title">
      <p class="eyebrow"><span></span>CELESTIAL STORIES</p>
      <h1>오늘의 행성 이야기</h1>
      <p>{{ weatherStore.selectedCity.name }}에서 지금 만날 수 있는 행성과 별자리, 깊은 우주 소식을 모았어요.</p>
    </div>

    <WorldSkyExplorer />
    <SolarSystemExplorer />
    <CosmicStoryGrid />
  </section>
</template>
