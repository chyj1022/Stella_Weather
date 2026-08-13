<script setup>
import UnitToggler from './UnitToggler.vue'
import { useConfigStore } from '@/stores/configStore'

defineProps({
  tabs: { type: Array, required: true },
  activeTab: { type: String, required: true },
  selectedCity: { type: Object, required: true },
})
const configStore = useConfigStore()

function tabIcon(id) {
  return { home: '✦', weather: '☁', stories: '◐', horoscope: '♌', settings: '⚙' }[id]
}
</script>

<template>
  <header class="topbar">
    <RouterLink class="brand" to="/" aria-label="Stella 홈">
      <span class="brand-mark" aria-hidden="true">✦</span>
      <span>Stella</span>
    </RouterLink>

    <nav class="desktop-nav" aria-label="주요 메뉴">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.id"
        :to="tab.to"
        :class="{ active: activeTab === tab.id }"
      >
        {{ tab.label }}
      </RouterLink>
    </nav>

    <div class="navigation-actions">
      <UnitToggler />
      <RouterLink class="location-pill" to="/weather">
        <span class="pulse-dot"></span>
        {{ selectedCity.name }} · {{ configStore.formatTemperature(selectedCity.temp) }}
        <span aria-hidden="true">⌄</span>
      </RouterLink>
    </div>
  </header>

  <nav class="mobile-nav" aria-label="모바일 메뉴">
    <RouterLink
      v-for="tab in tabs"
      :key="tab.id"
      :to="tab.to"
      :class="{ active: activeTab === tab.id }"
    >
      <span>{{ tabIcon(tab.id) }}</span>
      {{ tab.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.topbar { position: sticky; top: 18px; z-index: 20; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; width: min(1120px, calc(100vw - 64px)); min-height: 76px; margin: 0 auto; padding: 0 28px; border: 1px solid rgba(255,255,255,.16); border-radius: 28px; background: rgba(9,11,29,.7); box-shadow: 0 22px 60px rgba(0,0,0,.22); backdrop-filter: blur(24px); }
.brand { display: inline-flex; gap: 14px; align-items: center; justify-self: start; border: 0; color: #f6f3ff; background: none; font-family: 'Gmarket Sans',sans-serif; font-size: 34px; font-weight: 400; letter-spacing: -.035em; text-decoration: none; cursor: pointer; }
.brand-mark { display: grid; place-items: center; width: 35px; color: #c2b5ff; font-size: 31px; line-height: 1; filter: drop-shadow(0 0 10px #9989ff); }
.desktop-nav { display: flex; gap: 36px; height: 76px; }
.desktop-nav a { position: relative; display: grid; place-items: center; border: 0; color: rgba(238,236,250,.76); background: none; font: inherit; font-size: 14px; text-decoration: none; cursor: pointer; }
.desktop-nav a::after { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; content: ''; background: #c6b9ff; opacity: 0; transform: scaleX(.3); transition: .25s ease; }
.desktop-nav a:hover,.desktop-nav a.active { color: white; }
.desktop-nav a.active::after { opacity: 1; transform: scaleX(1); }
.location-pill { display: flex; gap: 9px; align-items: center; justify-self: end; padding: 10px 14px; border: 1px solid rgba(255,255,255,.13); border-radius: 999px; color: #f6f3ff; background: rgba(255,255,255,.06); font: inherit; font-size: 12px; text-decoration: none; cursor: pointer; }
.navigation-actions { display: flex; gap: 7px; align-items: center; justify-self: end; }
.pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #aaf0cc; box-shadow: 0 0 9px #75e9ac; }
.mobile-nav { display: none; }

@media (max-width: 800px) {
  .topbar { top: 0; grid-template-columns: 1fr auto; width: 100%; min-height: 68px; margin: 0; padding: 0 20px; border-width: 0 0 1px; border-radius: 0; }
  .desktop-nav { display: none; }
  .location-pill { font-size: 10px; }
  .mobile-nav { position: fixed; right: 10px; bottom: 10px; left: 10px; z-index: 30; display: grid; grid-template-columns: repeat(5,1fr); padding: 7px; border: 1px solid rgba(255,255,255,.13); border-radius: 18px; background: rgba(8,10,24,.9); backdrop-filter: blur(20px); }
  .mobile-nav a { display: flex; flex-direction: column; gap: 2px; align-items: center; padding: 5px 0; border: 0; border-radius: 11px; color: rgba(255,255,255,.48); background: none; font: inherit; font-size: 8px; text-decoration: none; }
  .mobile-nav a span { font-size: 14px; }
  .mobile-nav a.active { color: #d3c7ff; background: rgba(166,147,238,.1); }
}

@media (max-width: 520px) {
  .location-pill { display: none; }
}
</style>
