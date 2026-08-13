<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useConfigStore } from '@/stores/configStore'

defineProps({
  currentQuery: {
    type: String,
    default: '',
  },
  results: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update-query', 'select-city'])
const configStore = useConfigStore()
const searchArea = ref(null)
const isSuggestionsOpen = ref(false)

function updateQuery(event) {
  isSuggestionsOpen.value = true
  emit('update-query', event.target.value)
}

function selectCity(city) {
  isSuggestionsOpen.value = false
  emit('select-city', city)
}

function closeSuggestions() {
  isSuggestionsOpen.value = false
}

function handleDocumentPointerDown(event) {
  if (!searchArea.value?.contains(event.target)) closeSuggestions()
}

onMounted(() => document.addEventListener('pointerdown', handleDocumentPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', handleDocumentPointerDown))
</script>

<template>
  <div ref="searchArea" class="search-area" @keydown.esc="closeSuggestions">
    <div class="search-row">
      <label class="search-box">
        <span aria-hidden="true">⌕</span>
        <input
          :value="currentQuery"
          type="search"
          placeholder="도시 이름을 검색해 보세요"
          aria-label="도시 검색"
          :aria-expanded="isSuggestionsOpen && Boolean(currentQuery)"
          aria-controls="weather-search-suggestions"
          @focus="isSuggestionsOpen = true"
          @input="updateQuery"
        />
        <kbd>⌘ K</kbd>
      </label>
      <slot name="action" />
    </div>

    <Transition name="suggestions">
      <div
        v-if="isSuggestionsOpen && currentQuery"
        id="weather-search-suggestions"
        class="search-suggestions"
      >
        <button
          v-for="city in results"
          :key="`suggestion-${city.id}`"
          type="button"
          @click="selectCity(city)"
        >
          <span><b>{{ city.name }}</b><small>{{ city.area }} · {{ city.province }}</small></span>
          <em>{{ city.icon }} {{ configStore.formatTemperature(city.temp) }}</em>
        </button>
        <p v-if="results.length === 0">일치하는 도시가 없어요.</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.search-area { position: relative; width: 100%; }
.search-row { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 14px; align-items: center; width: 100%; }
.search-box { display: flex; width: 100%; max-width: none; height: 58px; min-height: 58px; margin: 0; align-items: center; padding: 0 16px; overflow: hidden; border: 1px solid rgba(255,255,255,.13); border-radius: 16px; background: rgba(15,17,35,.72); }
.search-box:focus-within { border-color: rgba(190,176,240,.48); box-shadow: 0 16px 45px rgba(0,0,0,.2); }
.search-box > span { color: #ded6ff; font-size: 24px; }
.search-box input { flex: 1; min-width: 0; padding: 17px 14px; border: 0; outline: none; background: transparent; color: white; font: inherit; }
.search-box input::placeholder { color: rgba(238,236,250,.5); }
.search-box kbd { padding: 4px 7px; border: 1px solid rgba(255,255,255,.13); border-radius: 8px; color: rgba(238,236,250,.76); font-size: 10px; }
.search-suggestions { position: absolute; z-index: 8; right: 0; left: 0; display: grid; max-width: none; margin-top: 8px; padding: 7px; border: 1px solid rgba(255,255,255,.14); border-radius: 18px; background: rgba(12,14,32,.96); box-shadow: 0 22px 55px rgba(0,0,0,.34); backdrop-filter: blur(20px); }
.search-suggestions button { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border: 0; border-radius: 12px; color: #f6f3ff; background: transparent; text-align: left; cursor: pointer; transition: .2s ease; }
.search-suggestions button:hover { background: rgba(185,170,244,.11); transform: translateX(2px); }
.search-suggestions button > span { display: flex; gap: 10px; align-items: baseline; }
.search-suggestions b { font-size: 13px; }
.search-suggestions small { color: rgba(238,236,250,.76); font-size: 9px; letter-spacing: .08em; }
.search-suggestions em { color: #ddd5ff; font-size: 11px; font-style: normal; }
.search-suggestions > p { padding: 16px 14px; color: rgba(238,236,250,.76); font-size: 11px; }
.suggestions-enter-active,.suggestions-leave-active { transition: opacity .2s ease, transform .2s ease; }
.suggestions-enter-from,.suggestions-leave-to { opacity: 0; transform: translateY(-6px); }

@media (max-width: 640px) {
  .search-row { grid-template-columns: 1fr; }
}
</style>
