<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import StellaNavigation from '@/components/common/StellaNavigation.vue'
import ExperienceBackground from '@/components/experience/ExperienceBackground.vue'
import ExperienceOverlays from '@/components/experience/ExperienceOverlays.vue'
import StellaExperienceProvider from '@/components/experience/StellaExperienceProvider.vue'
import { navigationItems } from '@/config/navigation'
import { useWeatherStore } from '@/stores/weatherStore'

const route = useRoute()
const weatherStore = useWeatherStore()

const activeTab = computed(() => String(route.meta.tab ?? 'not-found'))
const skyStyle = computed(() => ({
  '--sky-accent': weatherStore.selectedCity?.accent ?? '#8b7cf6',
  '--sky-position': weatherStore.selectedCity?.skyPosition ?? 'center',
}))
</script>

<template>
  <StellaExperienceProvider>
    <div class="stella-app" :style="skyStyle">
      <ExperienceBackground />

      <StellaNavigation
        :tabs="navigationItems"
        :active-tab="activeTab"
        :selected-city="weatherStore.selectedCity"
      />

      <main class="page-shell">
        <RouterView />
      </main>

      <ExperienceOverlays />

      <footer><span>STELLA</span><span>서울의 하늘을 기록하는 작은 천문대</span></footer>
    </div>
  </StellaExperienceProvider>
</template>
