<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  weatherStore,
  astronomyStore,
  seasonLabel,
  openDetail,
} = useStellaExperience()
</script>

<template>
<section class="cosmic-news-section">
          <div class="cosmic-news-heading">
            <div><small>NASA · SKY BRIEFING</small><h2>오늘 밤, 더 멀리 보는 우주 소식</h2></div>
            <span>{{ weatherStore.selectedCity.name }} · {{ astronomyStore.deepSkyNews.regionLabel }} · {{ seasonLabel }}철 큐레이션</span>
          </div>
          <div class="cosmic-news-grid">
            <article class="cosmic-news-card image-news" role="button" tabindex="0" @click="openDetail('clusterNews')" @keydown.enter="openDetail('clusterNews')">
              <img :src="astronomyStore.deepSkyNews.cluster.image" :alt="astronomyStore.deepSkyNews.cluster.imageAlt" />
              <div class="news-image-overlay"></div>
              <div class="news-copy"><small>{{ astronomyStore.deepSkyNews.cluster.tag }}</small><h3>{{ astronomyStore.deepSkyNews.cluster.title }}</h3><p>{{ astronomyStore.deepSkyNews.cluster.description }}</p><span>이야기 자세히 보기 →</span></div>
            </article>
            <article class="cosmic-news-card image-news" role="button" tabindex="0" @click="openDetail('nebulaNews')" @keydown.enter="openDetail('nebulaNews')">
              <img :src="astronomyStore.deepSkyNews.nebula.image" :alt="astronomyStore.deepSkyNews.nebula.imageAlt" />
              <div class="news-image-overlay"></div>
              <div class="news-copy"><small>{{ astronomyStore.deepSkyNews.nebula.tag }}</small><h3>{{ astronomyStore.deepSkyNews.nebula.title }}</h3><p>{{ astronomyStore.deepSkyNews.nebula.description }}</p><span>이야기 자세히 보기 →</span></div>
            </article>
            <article class="cosmic-news-card image-news" role="button" tabindex="0" @click="openDetail('galaxyNews')" @keydown.enter="openDetail('galaxyNews')">
              <img :src="astronomyStore.deepSkyNews.galaxy.image" :alt="astronomyStore.deepSkyNews.galaxy.imageAlt" />
              <div class="news-image-overlay"></div>
              <div class="news-copy"><small>{{ astronomyStore.deepSkyNews.galaxy.tag }}</small><h3>{{ astronomyStore.deepSkyNews.galaxy.title }}</h3><p>{{ astronomyStore.deepSkyNews.galaxy.description }}</p><span>이야기 자세히 보기 →</span></div>
            </article>
          </div>
        </section>
</template>

