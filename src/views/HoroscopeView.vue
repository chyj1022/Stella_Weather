<script setup>
import DailyFortune from '@/components/horoscope/DailyFortune.vue'
import NatalProfileCard from '@/components/horoscope/NatalProfileCard.vue'
import ZodiacHero from '@/components/horoscope/ZodiacHero.vue'
</script>

<template>
  <section class="page content-page horoscope-page">
    <ZodiacHero />
    <DailyFortune />
    <NatalProfileCard />
  </section>
</template>
