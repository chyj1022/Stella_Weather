<script setup>
defineProps({
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>

<template>
  <div class="page-title-component">
    <p class="eyebrow"><span></span>{{ eyebrow }}</p>
    <h1>{{ title }}</h1>
    <p>{{ description }}</p>
  </div>
</template>

<style scoped>
.page-title-component .eyebrow { display: flex; gap: 12px; align-items: center; color: #c9bbff; font-size: 10px; letter-spacing: .16em; }
.page-title-component .eyebrow span { width: 24px; height: 1px; background: #b7a7f2; }
.page-title-component h1 { margin: 18px 0 16px; color: #f6f3ff; font-family: 'Gmarket Sans', 'Wanted Sans Variable', sans-serif; font-size: clamp(42px, 4.5vw, 68px); font-weight: 400; line-height: 1.2; white-space: pre-line; }
.page-title-component > p:last-child { color: rgba(238,236,250,.76); font-size: 14px; line-height: 1.8; }
@media (max-width: 800px) { .page-title-component h1 { font-size: clamp(34px,9vw,42px); } }
</style>
