<script setup>
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()
</script>

<template>
  <button
    class="unit-toggler"
    type="button"
    :aria-label="`현재 ${configStore.unitSymbol}, 온도 단위 변경`"
    @click="configStore.toggleUnit"
  >
    {{ configStore.unitSymbol }}
  </button>
</template>

<style scoped>
.unit-toggler { display: grid; place-items: center; min-width: 40px; height: 38px; padding: 0 10px; border: 1px solid rgba(255,255,255,.13); border-radius: 999px; color: #d9d0ff; background: rgba(255,255,255,.06); font: inherit; font-size: 11px; font-weight: 700; cursor: pointer; transition: .2s ease; }
.unit-toggler:hover { border-color: #8f80ce; color: white; background: rgba(166,147,238,.12); }
.unit-toggler:focus-visible { outline: 2px solid #c6b9ff; outline-offset: 2px; }
</style>
