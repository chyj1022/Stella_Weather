<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  wishMessage,
  closeWish,
  selectedDetail,
  route,
  closeDetail,
  astronomyStore,
  weatherStore,
  zodiacConstellation,
  zodiac,
  moonLightPath,
  moonInfo,
  configStore,
} = useStellaExperience()
</script>

<template>
    <Transition name="wish">
      <div v-if="wishMessage" class="wish-overlay">
        <article class="wish-card" role="dialog" aria-modal="true" aria-labelledby="wish-title">
          <header class="wish-header">
            <div class="wish-star-mark" aria-hidden="true">✦</div>
            <small>YOUR LITTLE WISH GUIDE</small>
            <h2 id="wish-title">소원을 이루는 작은 방법</h2>
            <div class="wish-primary-tip">
              <strong>{{ wishMessage.tip }}</strong>
            </div>
          </header>
          <p class="wish-section-label">오늘의 행운 팁</p>
          <div class="wish-luck-grid" aria-label="오늘의 행운 정보">
            <div>
              <span><i :style="{ background: wishMessage.color.hex }"></i>행운의 색</span>
              <strong>{{ wishMessage.color.name }}</strong>
            </div>
            <div><span>◇ 행운의 아이템</span><strong>{{ wishMessage.item }}</strong></div>
            <div><span>07 행운의 숫자</span><strong>{{ wishMessage.number }}</strong></div>
          </div>
          <button class="wish-action" type="button" @click="closeWish">소원을 이루러 가기 <span>→</span></button>
        </article>
      </div>
    </Transition>
    <Transition name="detail-modal">
      <div v-if="selectedDetail && !(route.name === 'weather-detail' && selectedDetail.type === 'weather')" class="detail-overlay" @click.self="closeDetail">
        <article class="detail-panel" role="dialog" aria-modal="true" :aria-label="selectedDetail.title">
          <button class="detail-close" type="button" aria-label="상세 내용 닫기" @click="closeDetail">×</button>
          <div class="detail-hero">
            <div class="detail-copy">
              <small>{{ selectedDetail.tag }}</small>
              <h2>{{ selectedDetail.title }}</h2>
              <p>{{ selectedDetail.lead }}</p>
            </div>
            <div v-if="selectedDetail.type === 'constellation'" class="detail-star-map" aria-hidden="true">
              <svg viewBox="0 0 100 75">
                <polyline :points="astronomyStore.featuredConstellation.map((point) => point.join(',')).join(' ')" />
                <g v-for="(point, index) in astronomyStore.featuredConstellation" :key="`detail-featured-${index}`">
                  <circle class="featured-star-halo" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 5 : 3.5" />
                  <circle class="featured-star-core" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 1.8 : 1.15" />
                </g>
              </svg>
              <span>{{ weatherStore.selectedCity.constellation }}</span>
            </div>
            <div v-else-if="selectedDetail.type === 'horoscope'" class="detail-star-map" aria-hidden="true">
              <svg viewBox="0 0 100 80">
                <line
                  v-for="(line, index) in zodiacConstellation.lines"
                  :key="`detail-zodiac-line-${index}`"
                  :x1="zodiacConstellation.stars[line[0]][0]"
                  :y1="zodiacConstellation.stars[line[0]][1]"
                  :x2="zodiacConstellation.stars[line[1]][0]"
                  :y2="zodiacConstellation.stars[line[1]][1]"
                />
                <g v-for="(star, index) in zodiacConstellation.stars" :key="`detail-zodiac-${index}`">
                  <circle class="featured-star-halo" :cx="star[0]" :cy="star[1]" :r="star[2] * 3.2" />
                  <circle class="featured-star-core" :cx="star[0]" :cy="star[1]" :r="star[2]" />
                </g>
              </svg>
              <span>{{ zodiac.name }}</span>
            </div>
            <div v-else-if="selectedDetail.type === 'planet'" class="planet-visual detail-planet" :class="astronomyStore.planetVisualClass" aria-hidden="true"><span></span></div>
            <div v-else-if="selectedDetail.imageType === 'planet'" class="planet-visual detail-planet" :class="selectedDetail.planetVisualClass" aria-hidden="true"><span></span></div>
            <div v-else-if="selectedDetail.type === 'moon'" class="detail-moon-visual" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <defs>
                  <radialGradient id="moon-detail-light" cx="30%" cy="26%" r="78%">
                    <stop offset="0" stop-color="#fffef2" />
                    <stop offset=".52" stop-color="#dedcc9" />
                    <stop offset="1" stop-color="#989789" />
                  </radialGradient>
                  <clipPath id="moon-detail-phase"><path :d="moonLightPath" /></clipPath>
                </defs>
                <circle class="moon-disk-shadow" cx="50" cy="50" r="40" />
                <path class="moon-lit-surface" :d="moonLightPath" fill="url(#moon-detail-light)" />
                <g class="moon-craters detail-craters" clip-path="url(#moon-detail-phase)">
                  <circle cx="35" cy="34" r="5" /><circle cx="61" cy="28" r="3" />
                  <circle cx="67" cy="57" r="7" /><circle cx="39" cy="66" r="4" />
                  <circle cx="53" cy="46" r="2.5" /><circle cx="27" cy="52" r="3" />
                </g>
              </svg>
              <span>{{ moonInfo.phaseName }} · {{ moonInfo.illumination }}%</span>
            </div>
            <div v-else-if="selectedDetail.type === 'observation'" class="detail-observation-sky" aria-hidden="true">
              <i class="observation-nebula"></i>
              <i class="observation-horizon"></i>
              <svg viewBox="0 0 100 75">
                <circle class="ambient-star" cx="12" cy="15" r=".7" /><circle class="ambient-star" cx="83" cy="10" r=".45" />
                <circle class="ambient-star" cx="91" cy="50" r=".75" /><circle class="ambient-star" cx="18" cy="61" r=".45" />
                <polyline :points="astronomyStore.featuredConstellation.map((point) => point.join(',')).join(' ')" />
                <g v-for="(point, index) in astronomyStore.featuredConstellation" :key="`detail-observation-${index}`">
                  <circle class="featured-star-halo" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 5 : 3.5" />
                  <circle class="featured-star-core" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 1.8 : 1.15" />
                </g>
              </svg>
              <span>{{ weatherStore.selectedCity.name }} · {{ weatherStore.selectedCity.constellation }}</span>
            </div>
            <div v-else-if="selectedDetail.image" class="detail-news-image">
              <img :src="selectedDetail.image" :alt="selectedDetail.imageAlt" />
              <span>NASA · OFFICIAL IMAGE</span>
            </div>
            <div v-else class="detail-cosmos" aria-hidden="true">
              <i></i><i></i><i></i>
              <span>{{ selectedDetail.symbol }}</span>
            </div>
          </div>
          <div class="detail-facts">
            <section v-for="(fact, index) in selectedDetail.facts" :key="fact.label">
              <span>0{{ index + 1 }}</span>
              <div><small>{{ fact.label }}</small><p>{{ fact.text }}</p></div>
            </section>
          </div>
          <section v-if="selectedDetail.type === 'weather' && selectedDetail.forecast" class="weather-forecast-detail">
            <p v-if="selectedDetail.forecast.fallback" class="forecast-fallback-notice">
              실시간 예보 연결이 지연되어 저장된 도시 Mock 데이터로 상세 그래프를 구성했습니다.
            </p>
            <header>
              <div><small>24-HOUR WEATHER</small><h3>시간대별 날씨</h3></div>
              <span>앞으로 24시간 · 2시간 간격</span>
            </header>
            <div class="hourly-chart">
              <svg viewBox="0 0 100 105" preserveAspectRatio="none" role="img" aria-label="앞으로 24시간의 기온 변화 그래프">
                <polyline :points="selectedDetail.forecast.hourly.map((item) => `${item.x},${item.y}`).join(' ')" />
                <circle v-for="item in selectedDetail.forecast.hourly" :key="item.time" :cx="item.x" :cy="item.y" r="1.6" :class="{ night: item.isNight }" />
              </svg>
              <div class="hourly-labels">
                <span v-for="item in selectedDetail.forecast.hourly" :key="`label-${item.time}`">
                  <em>{{ item.condition.icon }}</em>
                  <b>{{ configStore.formatTemperature(item.temperature) }}</b>
                  <small>{{ item.hour }} · {{ item.isNight ? '밤' : '낮' }}</small>
                  <i>비 {{ item.rain }}%</i>
                </span>
              </div>
            </div>

            <div v-if="selectedDetail.forecast.best" class="night-forecast-summary">
              <span>별 관측은 낮을 제외하고 밤 시간만 계산합니다.</span>
              <b>가장 좋은 밤 시간 {{ selectedDetail.forecast.best.hour }} · {{ selectedDetail.forecast.best.score }}점</b>
            </div>

            <header class="weekly-heading">
              <div><small>7-DAY STARGAZING</small><h3>요일별 별 관측 점수</h3></div>
              <span>낮을 제외한 각 날짜의 밤 최고 점수</span>
            </header>
            <div class="weekly-forecast">
              <article v-for="day in selectedDetail.forecast.daily" :key="day.dateKey" :class="day.grade.tone">
                <small>{{ day.weekday }} · {{ day.dateLabel }}</small>
                <span class="weekly-icon">{{ day.condition.icon }}</span>
                <strong>{{ day.score }}점</strong>
                <b>{{ day.bestHour }} · {{ day.condition.label }}</b>
                <p>{{ configStore.formatTemperature(day.min) }} / {{ configStore.formatTemperature(day.max) }} · 강수 {{ day.rain }}%</p>
              </article>
            </div>
          </section>
          <div class="detail-footer">
            <span>내용은 이해하기 쉽게 요약·재구성했습니다.</span>
            <a v-if="selectedDetail.source" :href="selectedDetail.source" target="_blank" rel="noopener noreferrer">
              {{ selectedDetail.sourceLabel }} <b>↗</b>
            </a>
          </div>
        </article>
      </div>
    </Transition>
</template>

