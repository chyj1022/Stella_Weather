<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'

const {
  openDetail,
  dailyLuck,
} = useStellaExperience()
</script>

<template>
<div class="fortune-grid">
          <article class="glass-card main-fortune interactive-card" role="button" tabindex="0" @click="openDetail('horoscope')" @keydown.enter="openDetail('horoscope')">
            <small>TODAY'S MESSAGE</small>
            <blockquote>“익숙한 궤도를 조금 벗어날 때,<br />당신만의 새로운 별이 보여요.”</blockquote>
            <p>오늘은 빠른 결론보다 충분한 관찰이 필요한 날입니다. 오후에 찾아오는 작은 제안이 다음 주의 흐름을 바꿀 수 있어요.</p>
          </article>
          <article class="glass-card luck-card interactive-card" role="button" tabindex="0" @click="openDetail('horoscope')" @keydown.enter="openDetail('horoscope')"><span>행운의 컬러</span><i :style="{ background: dailyLuck.color.hex, boxShadow: `0 0 20px ${dailyLuck.color.hex}55` }"></i><strong>{{ dailyLuck.color.name }}</strong><small>{{ dailyLuck.color.hex }}</small></article>
          <article class="glass-card luck-card interactive-card" role="button" tabindex="0" @click="openDetail('horoscope')" @keydown.enter="openDetail('horoscope')"><span>행운의 숫자</span><strong class="luck-number">{{ dailyLuck.number }}</strong><small>{{ dailyLuck.item }}을 가까이 두세요</small></article>
          <article class="glass-card energy-card interactive-card" role="button" tabindex="0" @click="openDetail('horoscope')" @keydown.enter="openDetail('horoscope')">
            <span>오늘의 에너지</span>
            <div><b>관계</b><i><em style="width: 82%"></em></i><strong>82</strong></div>
            <div><b>집중</b><i><em style="width: 74%"></em></i><strong>74</strong></div>
            <div><b>영감</b><i><em style="width: 91%"></em></i><strong>91</strong></div>
          </article>
        </div>
</template>

