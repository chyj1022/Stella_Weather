<script setup>
defineProps({
  number: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>

<template>
  <div class="setting-row">
    <div class="setting-copy">
      <span>{{ number }}</span>
      <h2>{{ title }}</h2>
      <p>{{ description }}</p>
    </div>
    <div class="setting-control"><slot /></div>
  </div>
</template>

<style scoped>
.setting-row { display: grid; grid-template-columns: minmax(0,1fr) minmax(300px,380px); gap: clamp(32px,5vw,64px); align-items: center; min-height: 138px; padding: 28px 0; border-bottom: 1px solid rgba(255,255,255,.13); }
.setting-copy { display: grid; grid-template-columns: 45px 1fr; }
.setting-copy > span { grid-row: 1 / 3; color: #9d8fe0; font-size: 15px; font-weight: 300; }
.setting-copy h2 { margin: 0; font-size: 17px; line-height: 1.4; }
.setting-copy p { max-width: 580px; margin: 8px 0 0; color: rgba(238,236,250,.68); font-size: 14px; line-height: 1.75; word-break: keep-all; }
.setting-control { display: flex; align-items: center; justify-content: flex-end; width: 100%; min-width: 0; }
.setting-control > :deep(*) { min-width: 0; }
@media (max-width: 800px) { .setting-row { grid-template-columns: 1fr; gap: 20px; min-height: 0; padding: 26px 0; } .setting-control { justify-content: flex-start; } }
@media (max-width: 430px) { .setting-copy { grid-template-columns: 36px 1fr; } .setting-copy h2 { font-size: 16px; } .setting-copy p { font-size: 13px; } }
</style>
