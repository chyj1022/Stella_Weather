<script setup>
import CurrentSkyCard from '@/components/home/CurrentSkyCard.vue'
import MoonPhaseCard from '@/components/home/MoonPhaseCard.vue'
import ObservationPlanner from '@/components/home/ObservationPlanner.vue'
import SkyHero from '@/components/home/SkyHero.vue'
import TonightHighlights from '@/components/home/TonightHighlights.vue'
</script>

<template>
  <section class="page home-page">
    <SkyHero />
    <CurrentSkyCard />
    <TonightHighlights />
    <MoonPhaseCard />
    <ObservationPlanner />
  </section>
</template>
