<script setup>
import { useRoute } from 'vue-router'
import PageTitle from '@/components/common/PageTitle.vue'

defineOptions({ name: 'NotFoundView' })

const route = useRoute()
</script>

<template>
  <section class="page content-page">
    <PageTitle
      eyebrow="404 · NOT FOUND"
      title="요청한 페이지를 찾을 수 없어요"
      description="주소를 다시 확인하거나 홈으로 돌아가 주세요."
    />
    <article class="glass-card not-found-card">
      <span>UNKNOWN ROUTE</span>
      <h2>{{ route.fullPath }}</h2>
      <p>라우터의 Catch-all 규칙이 정의되지 않은 주소를 감지했습니다.</p>
      <RouterLink class="stella-button" to="/">홈으로 돌아가기 →</RouterLink>
    </article>
  </section>
</template>

<style scoped>
.not-found-card { width: min(760px, 100%); margin: 44px auto 0; padding: 42px; text-align: center; }
.not-found-card > span { color: #b9aaff; font-size: 12px; letter-spacing: .18em; }
.not-found-card h2 { margin: 14px 0 10px; overflow-wrap: anywhere; font-family: 'Gmarket Sans', sans-serif; font-size: clamp(25px, 4vw, 40px); }
.not-found-card p { margin: 0 auto 28px; color: var(--stella-muted); line-height: 1.8; }
</style>
