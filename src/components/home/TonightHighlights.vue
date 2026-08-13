<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  weatherStore,
  openDetail,
  astronomyStore,
  zodiacConstellation,
  zodiac,
  moveTo,
} = useStellaExperience()
</script>

<template>
<div class="section-heading full-width">
          <div>
            <span>TONIGHT'S CURATION</span>
            <h2>오늘 밤, 놓치지 마세요</h2>
          </div>
          <button type="button" @click="moveTo('stories')">전체 이야기 <span>→</span></button>
        </div>

<section class="curation-grid full-width">
          <article class="feature-card constellation-card interactive-card" role="button" tabindex="0" @click="openDetail('constellation')" @keydown.enter="openDetail('constellation')">
            <div class="card-top"><span>01</span><span>가장 잘 보이는 별자리</span></div>
            <div class="featured-constellation-art" aria-hidden="true">
              <svg viewBox="0 0 100 75">
                <polyline :points="astronomyStore.featuredConstellation.map((point) => point.join(',')).join(' ')" />
                <g v-for="(point, index) in astronomyStore.featuredConstellation" :key="`featured-star-${index}`">
                  <circle class="featured-star-halo" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 5 : 3.5" />
                  <circle class="featured-star-core" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 1.8 : 1.15" />
                </g>
              </svg>
            </div>
            <div class="feature-copy">
              <small>CONSTELLATION</small>
              <h3>{{ weatherStore.selectedCity.constellation }}</h3>
              <p>{{ weatherStore.selectedCity.myth }}</p>
            </div>
          </article>

          <article class="feature-card planet-card interactive-card" role="button" tabindex="0" @click="openDetail('planet')" @keydown.enter="openDetail('planet')">
            <div class="card-top"><span>02</span><span>오늘의 행성</span></div>
            <div class="planet-visual" :class="astronomyStore.planetVisualClass"><span></span></div>
            <div class="feature-copy">
              <small>PLANET OF THE NIGHT</small>
              <h3>{{ astronomyStore.visiblePlanet.name }}</h3>
              <p>{{ astronomyStore.visiblePlanet.positionLabel }}</p>
            </div>
          </article>

          <article class="feature-card horoscope-card interactive-card" role="button" tabindex="0" @click="openDetail('horoscope')" @keydown.enter="openDetail('horoscope')">
            <div class="card-top"><span>03</span><span>나의 별자리</span></div>
            <div class="zodiac-constellation-art compact" aria-hidden="true">
              <svg viewBox="0 0 100 80">
                <line
                  v-for="(line, index) in zodiacConstellation.lines"
                  :key="`home-line-${index}`"
                  :x1="zodiacConstellation.stars[line[0]][0]"
                  :y1="zodiacConstellation.stars[line[0]][1]"
                  :x2="zodiacConstellation.stars[line[1]][0]"
                  :y2="zodiacConstellation.stars[line[1]][1]"
                  class="zodiac-line"
                />
                <g
                  v-for="(star, index) in zodiacConstellation.stars"
                  :key="`home-star-${index}`"
                  :class="{ 'major-star': star[2] >= 2.5 }"
                >
                  <circle class="zodiac-halo" :cx="star[0]" :cy="star[1]" :r="star[2] * 3.5" />
                  <circle class="zodiac-star" :cx="star[0]" :cy="star[1]" :r="star[2]" />
                </g>
              </svg>
            </div>
            <div class="feature-copy">
              <small>DAILY HOROSCOPE</small>
              <h3>{{ zodiac.name }}</h3>
              <p>익숙한 선택보다 작은 호기심을 따라가 보세요. 예상 밖의 반짝임을 발견할 거예요.</p>
            </div>
          </article>
        </section>
</template>

