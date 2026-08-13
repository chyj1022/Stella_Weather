<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'

defineProps({
  cityItem: {
    type: Object,
    required: true,
  },
  sunInfo: {
    type: Object,
    default: () => ({ sunrise: '--:--', sunset: '--:--', daylightPercent: 50 }),
  },
  selected: {
    type: Boolean,
    default: false,
  },
  favorite: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select-card', 'click-detail', 'toggle-favorite'])
const configStore = useConfigStore()
const warmThreshold = computed(() => configStore.formatTemperature(25))
</script>

<template>
  <article
    class="weather-city-card"
    :class="{ selected }"
    role="button"
    tabindex="0"
    @click="emit('select-card', cityItem)"
    @keydown.enter="emit('select-card', cityItem)"
  >
    <div class="weather-card-top">
      <div class="city-heading">
        <span class="city-icon">{{ cityItem.icon }}</span>
        <div class="city-copy">
          <div class="city-name-row">
            <h2>{{ cityItem.name }}</h2>
            <button
              type="button"
              class="favorite-button"
              :class="{ active: favorite }"
              :aria-pressed="favorite"
              :aria-label="`${cityItem.name} ${favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}`"
              @click.stop="emit('toggle-favorite', cityItem)"
            >{{ favorite ? '★' : '☆' }}</button>
          </div>
          <p>{{ cityItem.area }} · {{ cityItem.status }}</p>
        </div>
      </div>
      <strong class="city-temp">{{ configStore.formatTemperature(cityItem.temp) }}</strong>
    </div>

    <div v-if="cityItem.temp >= 25" class="condition-chip hot">⌁ 더움 · {{ warmThreshold }} 이상</div>
    <div v-else class="condition-chip cool">❄ 선선함 · {{ warmThreshold }} 미만</div>

    <div class="city-metrics">
      <span>습도 <b>{{ cityItem.humidity }}%</b></span>
      <span>강수 <b>{{ cityItem.rain }}%</b></span>
      <span>관측 <b>{{ cityItem.skyScore }}점</b></span>
    </div>
    <div class="city-sun-time">
      <span>☀ {{ sunInfo.sunrise }}</span>
      <i><em :style="{ width: `${sunInfo.daylightPercent}%` }"></em></i>
      <span>{{ sunInfo.sunset }} ◐</span>
    </div>
    <button type="button" class="detail-button" @click.stop="emit('click-detail', cityItem)">
      상세보기 ↗
    </button>
  </article>
</template>

<style scoped>
.weather-city-card { position: relative; padding: 24px; border: 1px solid rgba(255,255,255,.13); border-radius: 22px; color: #f6f3ff; background: rgba(15,17,35,.5); cursor: pointer; transition: .25s ease; backdrop-filter: blur(20px); }
.weather-city-card:hover,.weather-city-card.selected { border-color: color-mix(in srgb, var(--sky-accent) 65%, white); transform: translateY(-3px); box-shadow: 0 18px 45px rgba(0,0,0,.18); }
.weather-city-card:focus-visible { outline: 2px solid #b9aaf4; outline-offset: 3px; }
.weather-card-top { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 18px; align-items: start; }
.city-heading { display: flex; gap: 13px; align-items: center; min-width: 0; }
.city-copy { min-width: 0; }
.city-name-row { display: flex; gap: 8px; align-items: center; min-width: 0; }
.city-icon { display: grid; place-items: center; width: 42px; height: 42px; border: 1px solid rgba(255,255,255,.13); border-radius: 50%; color: #dfd4ff; font-size: 22px; }
.city-heading h2 { margin: 0; font-size: 19px; }
.city-heading p { margin: 2px 0 0; overflow: hidden; color: rgba(238,236,250,.76); font-size: 14px; text-overflow: ellipsis; white-space: nowrap; }
.favorite-button { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; padding: 0; border: 1px solid rgba(255,255,255,.2); border-radius: 50%; color: rgba(240,235,255,.72); background: rgba(8,10,25,.72); font-size: 16px; line-height: 1; cursor: pointer; transition: color .2s ease,border-color .2s ease,background .2s ease,transform .2s ease; }
.favorite-button:hover { color: #ffe082; border-color: rgba(255,215,92,.38); transform: scale(1.08); }
.favorite-button.active { color: #ffd75c; border-color: rgba(255,215,92,.42); background: rgba(255,203,60,.1); text-shadow: 0 0 9px rgba(255,211,76,.5); }
.favorite-button:focus-visible { outline: 2px solid #ffe082; outline-offset: 2px; }
.city-temp { align-self: start; display: block; padding-top: 2px; font-size: 32px; font-weight: 300; line-height: 1; white-space: nowrap; }
.condition-chip { display: inline-block; margin: 20px 0 18px; padding: 6px 10px; border-radius: 999px; font-size: 14px; }
.condition-chip.hot { color: #ffc0aa; background: rgba(242,143,110,.16); }
.condition-chip.cool { color: #a7d6ff; background: rgba(113,178,235,.16); }
.city-metrics { display: flex; gap: 22px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,.13); color: rgba(238,236,250,.76); font-size: 14px; }
.city-metrics b { margin-left: 4px; color: white; }
.city-sun-time { display: grid; grid-template-columns: auto 1fr auto; gap: 8px; align-items: center; margin-top: 14px; padding: 13px 82px 0 0; border-top: 1px solid rgba(255,255,255,.13); color: rgba(238,236,250,.76); font-size: 12px; }
.city-sun-time i { height: 2px; background: rgba(255,255,255,.1); }
.city-sun-time em { display: block; height: 100%; background: linear-gradient(90deg,#efca78,#8878d6); }
.detail-button { position: absolute; right: 22px; bottom: 19px; border: 0; color: #bdb2ef; background: none; font-size: 14px; cursor: pointer; }
.detail-button:hover { color: white; }

@media (max-width: 560px) {
  .weather-city-card { padding: 20px; }
  .weather-card-top { gap: 12px; }
  .city-temp { font-size: 27px; }
  .favorite-button { width: 26px; height: 26px; font-size: 15px; }
  .city-metrics { gap: 12px; }
}
</style>
