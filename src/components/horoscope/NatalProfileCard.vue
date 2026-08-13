<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  zodiacConstellation,
  zodiac,
  birthday,
  birthTime,
  birthPlace,
  moveTo,
  astroSeekUrl,
} = useStellaExperience()
</script>

<template>
<section class="natal-section" aria-labelledby="natal-profile-title">
          <div class="section-heading natal-heading">
            <div><span>MY NATAL PROFILE</span><h2 id="natal-profile-title">내가 태어난 순간의 하늘</h2></div>
            <p>설정에 저장된 출생 정보를 바탕으로 구성한 프로필이에요.</p>
          </div>
          <div class="story-grid natal-grid">
            <article class="glass-card natal-sign-card">
              <small>SUN SIGN</small>
              <div class="zodiac-constellation-art compact" aria-hidden="true">
                <svg viewBox="0 0 100 80">
                  <line
                    v-for="(line, index) in zodiacConstellation.lines"
                    :key="`natal-line-${index}`"
                    :x1="zodiacConstellation.stars[line[0]][0]"
                    :y1="zodiacConstellation.stars[line[0]][1]"
                    :x2="zodiacConstellation.stars[line[1]][0]"
                    :y2="zodiacConstellation.stars[line[1]][1]"
                  />
                  <g v-for="(star, index) in zodiacConstellation.stars" :key="`natal-star-${index}`">
                    <circle class="zodiac-halo" :cx="star[0]" :cy="star[1]" :r="star[2] * 3.2" />
                    <circle class="zodiac-star" :cx="star[0]" :cy="star[1]" :r="star[2]" />
                  </g>
                </svg>
                <span>{{ zodiac.name }}</span>
              </div>
              <h3>{{ zodiac.name }}, 나의 태양 별자리</h3>
              <p>나를 움직이는 중심 에너지와 삶을 바라보는 기본적인 태도를 상징해요.</p>
            </article>
            <article class="glass-card natal-data-card">
              <small>BIRTH DATA</small>
              <h3>출생 정보</h3>
              <dl>
                <div><dt>DATE</dt><dd>{{ birthday }}</dd></div>
                <div><dt>TIME</dt><dd>{{ birthTime || '시간 미상' }}</dd></div>
                <div><dt>PLACE</dt><dd>{{ birthPlace || '출생지 미입력' }}</dd></div>
              </dl>
              <button class="natal-edit" type="button" @click="moveTo('settings')">출생 정보 수정 <span>→</span></button>
            </article>
            <article class="glass-card natal-link-card">
              <small>FULL NATAL CHART</small>
              <div class="natal-orbit-mark" aria-hidden="true"><i></i><i></i><span>✦</span></div>
              <h3>별자리 너머의<br />정밀한 출생 차트</h3>
              <p>달 별자리와 상승궁, 열두 하우스까지 전문 계산기에서 확인해 보세요.</p>
              <a :href="astroSeekUrl" target="_blank" rel="noopener noreferrer">Astro‑Seek에서 확인 <span>↗</span></a>
            </article>
          </div>
          <p class="natal-disclaimer">점성술 해석은 자기 이해와 재미를 위한 참고 콘텐츠입니다.</p>
        </section>
</template>

