<script setup>
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import {
  Body,
  Illumination,
  MoonPhase,
  Observer,
  SearchRiseSet,
} from 'astronomy-engine'
import { useAstronomyStore } from '@/stores/astronomyStore'
import { useConfigStore } from '@/stores/configStore'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import { useWeatherStore } from '@/stores/weatherStore'
import { stellaExperienceKey } from '@/composables/stellaExperienceContext'

const configStore = useConfigStore()
const userSettingsStore = useUserSettingsStore()
const weatherStore = useWeatherStore()
const astronomyStore = useAstronomyStore()
const {
  birthday,
  birthTime,
  birthPlace,
  defaultCityId,
} = storeToRefs(userSettingsStore)

const tabs = [
  { id: 'home', label: '홈', to: '/' },
  { id: 'weather', label: '날씨', to: '/weather' },
  { id: 'stories', label: '행성 이야기', to: '/stories' },
  { id: 'horoscope', label: '별자리 운세', to: '/horoscope' },
  { id: 'settings', label: '설정', to: '/settings' },
]

const route = useRoute()
const router = useRouter()
const activeTab = computed(() => String(route.meta.tab || 'not-found'))
const wishMessage = ref('')
const selectedDetail = ref(null)
const meteor = ref({
  id: 0,
  visible: false,
  top: 18,
  left: 78,
  travelX: -58,
  travelY: 55,
  angle: -28,
  length: 105,
  glow: 1,
  duration: 1.7,
})

const seasonSets = {
  겨울: ['오리온자리', '황소자리', '쌍둥이자리', '페가수스자리', '안드로메다자리', '물병자리'],
  봄: ['사자자리', '처녀자리', '목동자리', '쌍둥이자리', '황소자리', '안드로메다자리'],
  여름: ['거문고자리', '백조자리', '독수리자리', '목동자리', '처녀자리', '물병자리'],
  가을: ['페가수스자리', '안드로메다자리', '물병자리', '거문고자리', '백조자리', '독수리자리'],
}

// 12개 별자리의 대표적인 실루엣을 별 좌표와 연결선으로 표현한 미니 성도
const zodiacStarMaps = {
  양자리: {
    stars: [[12, 48, 1.6], [32, 35, 2.7], [57, 37, 2], [79, 22, 1.4]],
    lines: [[0, 1], [1, 2], [2, 3]],
  },
  황소자리: {
    stars: [[8, 13, 1.2], [28, 31, 1.8], [48, 47, 3], [68, 29, 1.7], [91, 13, 1.2], [48, 47, 3], [37, 68, 1.4], [61, 67, 1.5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [2, 7]],
  },
  쌍둥이자리: {
    stars: [[25, 10, 2.5], [35, 29, 1.4], [34, 50, 1.8], [24, 70, 1.3], [71, 12, 2.8], [60, 31, 1.6], [61, 52, 1.9], [75, 70, 1.4]],
    lines: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [1, 5], [2, 6]],
  },
  게자리: {
    stars: [[50, 10, 1.5], [49, 33, 2.5], [23, 52, 1.4], [11, 70, 1.2], [74, 51, 1.7], [89, 67, 1.2]],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5]],
  },
  사자자리: {
    stars: [[12, 48, 1.4], [29, 30, 2], [45, 15, 1.5], [54, 32, 2.8], [42, 49, 1.7], [60, 61, 1.5], [82, 54, 2.2], [92, 39, 1.2]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 4], [4, 5], [5, 6], [6, 7]],
  },
  처녀자리: {
    stars: [[10, 16, 1.2], [31, 31, 1.7], [51, 44, 2.8], [73, 31, 1.5], [91, 45, 1.2], [51, 44, 2.8], [43, 70, 2.1], [69, 65, 1.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [2, 7]],
  },
  천칭자리: {
    stars: [[50, 10, 1.5], [23, 35, 2.4], [40, 65, 1.5], [72, 61, 2.1], [83, 31, 1.4], [50, 10, 1.5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 4]],
  },
  전갈자리: {
    stars: [[10, 15, 1.3], [23, 26, 1.6], [38, 25, 2.2], [48, 39, 3], [54, 55, 1.5], [68, 65, 1.7], [83, 59, 1.4], [91, 45, 1.8], [84, 34, 1.1]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
  },
  사수자리: {
    stars: [[12, 53, 1.3], [30, 40, 2], [47, 48, 1.6], [64, 33, 2.7], [82, 42, 1.3], [72, 65, 1.7], [44, 67, 1.5], [31, 19, 1.2]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [1, 7], [7, 3]],
  },
  염소자리: {
    stars: [[10, 20, 1.3], [31, 35, 2.3], [48, 58, 1.6], [70, 65, 1.5], [90, 32, 2.5], [67, 42, 1.3], [46, 20, 1.5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 5]],
  },
  물병자리: {
    stars: [[8, 22, 1.3], [25, 34, 2.2], [42, 22, 1.5], [58, 37, 2.7], [76, 29, 1.4], [91, 43, 1.2], [58, 37, 2.7], [49, 62, 1.5], [67, 70, 1.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 7], [7, 8]],
  },
  물고기자리: {
    stars: [[8, 24, 1.3], [21, 12, 1.6], [34, 26, 2.1], [24, 42, 1.4], [45, 48, 1.3], [61, 52, 1.4], [75, 66, 2.2], [91, 55, 1.4], [85, 35, 1.5], [72, 29, 1.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 6]],
  },
}

const happinessTips = [
  '미뤄둔 짧은 안부를 먼저 건네보세요.',
  '고마웠던 사람 한 명을 떠올려 마음을 표현해 보세요.',
  '오늘의 중요한 결정은 세 번 천천히 숨을 쉰 뒤 내려보세요.',
  '평소와 다른 길로 10분만 산책해 보세요.',
  '보랏빛 물건을 가까이 두면 작은 변화를 발견하기 좋아요.',
]

const luckyColors = [
  { name: 'Moon Violet', hex: '#A997DF' },
  { name: 'Starlight Blue', hex: '#8FAFE8' },
  { name: 'Aurora Mint', hex: '#83D5C2' },
  { name: 'Solar Amber', hex: '#E4B873' },
  { name: 'Nebula Rose', hex: '#D891AD' },
  { name: 'Cosmic Silver', hex: '#BFC5D8' },
]
const luckyItems = ['은빛 펜', '작은 손거울', '별 모양 키링', '푸른 손수건', '둥근 메모장', '투명한 유리컵']

function createLuckSeed(value) {
  return [...value].reduce((seed, character) => ((seed * 31) + character.charCodeAt(0)) >>> 0, 2166136261)
}

const dailyLuck = computed(() => {
  const now = astronomyStore.currentTime
  const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  const seed = createLuckSeed(`${birthday.value}-${dateKey}`)
  return {
    color: luckyColors[seed % luckyColors.length],
    item: luckyItems[Math.floor(seed / 7) % luckyItems.length],
    number: String((seed % 89) + 1).padStart(2, '0'),
    tip: happinessTips[Math.floor(seed / 13) % happinessTips.length],
  }
})

let meteorTimer
let weatherRefreshTimer

const zodiac = computed(() => userSettingsStore.zodiac)

const zodiacConstellation = computed(() => zodiacStarMaps[zodiac.value.name])
const astroSeekUrl = 'https://horoscopes.astro-seek.com/birth-chart-horoscope-online'

const today = new Date()

const seasonLabel = computed(() => {
  const month = today.getMonth() + 1
  if (month === 12 || month <= 2) return '겨울'
  if (month <= 5) return '봄'
  if (month <= 8) return '여름'
  return '가을'
})

const starField = computed(() => {
  const cityIndex = weatherStore.weatherList.findIndex((city) => city.id === weatherStore.selectedCityId)
  let seed = (today.getMonth() + 1) * 10000 + today.getDate() * 101 + (cityIndex + 1) * 997
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }

  return Array.from({ length: 240 }, (_, index) => {
    const bright = index % 17 === 0
    return {
      id: `${weatherStore.selectedCityId}-${index}`,
      x: random() * 100,
      y: random() * 96,
      size: bright ? 2.4 + random() * 2.8 : 0.55 + random() * 1.65,
      opacity: bright ? 0.86 : 0.28 + random() * 0.58,
      delay: random() * -7,
      duration: 2.4 + random() * 5,
      bright,
      warm: index % 23 === 0,
    }
  })
})

const visibleSky = computed(() => {
  const cityIndex = weatherStore.weatherList.findIndex((city) => city.id === weatherStore.selectedCityId)
  const positions = [
    { left: 3, top: 8, rotate: -8 },
    { left: 78, top: 10, rotate: 9 },
    { left: 5, top: 39, rotate: 7 },
    { left: 79, top: 43, rotate: -11 },
    { left: 15, top: 73, rotate: -4 },
    { left: 64, top: 72, rotate: 8 },
  ]
  const names = [...seasonSets[seasonLabel.value]]
  const shifted = names.map((_, index) => names[(index + cityIndex) % names.length])
  return shifted.map((name, index) => ({
    name,
    points: astronomyStore.constellationCatalog[name],
    ...positions[index],
    left: positions[index].left + (((cityIndex + index) % 3) - 1) * 2,
    top: positions[index].top + ((cityIndex + index) % 2) * 3,
  }))
})

function getMoonPhaseName(phase) {
  if (phase < 22.5 || phase >= 337.5) return '삭에 가까운 달'
  if (phase < 67.5) return '초승달'
  if (phase < 112.5) return '상현달'
  if (phase < 157.5) return '차오르는 달'
  if (phase < 202.5) return '보름달'
  if (phase < 247.5) return '기우는 달'
  if (phase < 292.5) return '하현달'
  return '그믐달'
}

function formatCityTime(date) {
  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: weatherStore.selectedCity.timezone ?? 'Asia/Seoul',
  }).format(date)
}

const moonInfo = computed(() => {
  const phase = MoonPhase(astronomyStore.currentTime)
  const illumination = Math.round(Illumination(Body.Moon, astronomyStore.currentTime).phase_fraction * 100)
  const phaseName = getMoonPhaseName(phase)
  const waxing = phase < 180
  const observer = new Observer(weatherStore.selectedCity.lat, weatherStore.selectedCity.lng, 0)
  const moonset = SearchRiseSet(Body.Moon, observer, -1, astronomyStore.currentTime, 2)
  const moonsetTime = moonset ? formatCityTime(moonset.date) : null
  const recommendation = illumination <= 18
    ? '달빛이 약해 해가 진 뒤부터 희미한 별을 보기 좋아요.'
    : moonsetTime
      ? `다음 월몰 ${moonsetTime} 이후에는 달빛 간섭이 줄어들어요.`
      : '달과 반대쪽 하늘을 보면 달빛 간섭을 줄일 수 있어요.'
  const guidance = illumination >= 75
    ? '달빛이 강한 밤이에요. 희미한 성운보다 달 표면과 밝은 행성을 먼저 관측해 보세요.'
    : illumination <= 25
      ? '어두운 하늘이 길게 열리는 시기예요. 은하수와 희미한 별을 찾기 좋은 조건입니다.'
      : '달의 밝은 쪽과 반대 방향을 바라보면 같은 장소에서도 더 희미한 별을 찾을 수 있어요.'

  return {
    phase,
    phaseName,
    illumination,
    waxing,
    directionLabel: waxing ? '차오르는 중' : '기우는 중',
    recommendation,
    guidance,
    step: Math.min(4, Math.round(phase / 90)),
  }
})

const moonLightPath = computed(() => {
  const radius = 40
  const center = 50
  const samples = 48
  const waxing = moonInfo.value.phase <= 180
  const terminatorAngle = waxing
    ? moonInfo.value.phase * Math.PI / 180
    : (moonInfo.value.phase - 180) * Math.PI / 180
  const terminatorScale = Math.cos(terminatorAngle)
  const limb = []
  const terminator = []

  for (let index = 0; index <= samples; index += 1) {
    const y = -radius + (radius * 2 * index) / samples
    const xRadius = Math.sqrt(Math.max(0, radius ** 2 - y ** 2))
    limb.push(`${center + (waxing ? xRadius : -xRadius)},${center + y}`)
  }
  for (let index = samples; index >= 0; index -= 1) {
    const y = -radius + (radius * 2 * index) / samples
    const xRadius = Math.sqrt(Math.max(0, radius ** 2 - y ** 2))
    terminator.push(`${center + terminatorScale * xRadius},${center + y}`)
  }

  return `M ${[...limb, ...terminator].join(' L ')} Z`
})

const detailContent = computed(() => ({
  constellation: {
    tag: 'KASI · CONSTELLATION LEGEND',
    title: `별빛으로 남은 ${weatherStore.selectedCity.constellation}`,
    lead: weatherStore.selectedCity.myth,
    symbol: '✦',
    facts: [
      { label: '전설 속 장면', text: weatherStore.selectedCity.constellation === '거문고자리'
        ? '오르페우스는 거문고 연주로 지하세계의 마음까지 움직였지만, 마지막 순간 뒤를 돌아보며 에우리디케를 다시 잃었습니다. 그의 음악을 기억하기 위해 거문고가 하늘에 올랐다고 전해져요.'
        : `${weatherStore.selectedCity.myth} 오래전 사람들은 별 사이의 선에 영웅과 신들의 기억을 담았습니다.` },
      { label: '오늘의 관측', text: weatherStore.selectedCity.tip },
      { label: '하늘의 좌표', text: `${weatherStore.selectedCity.name}의 ${seasonLabel.value}철 밤하늘 · 관측 지수 ${weatherStore.selectedCity.skyScore}점` },
    ],
    sourceLabel: '한국천문연구원 별자리 전설에서 더 읽기',
    source: 'https://astro.kasi.re.kr/kor/post/constellationLegend',
  },
  planet: {
    tag: 'NASA · GREAT OBSERVATORIES',
    title: `${astronomyStore.visiblePlanet.name}, 지금 가장 높은 행성`,
    lead: `${astronomyStore.visiblePlanet.summary} ${astronomyStore.visiblePlanet.note}`,
    symbol: '◉',
    facts: [
      { label: 'X선으로 보는 하늘', text: '초신성 잔해, 충돌하는 은하, 블랙홀 주변처럼 에너지가 높은 환경을 다른 색의 데이터로 바꾸어 보여줘요.' },
      { label: '함께 읽는 우주', text: '찬드라의 X선 관측은 허블과 제임스 웹의 관측과 결합될 때 하나의 천체를 여러 파장으로 이해하게 해줍니다.' },
      { label: '현재 위치', text: astronomyStore.visiblePlanet.positionLabel },
    ],
    sourceLabel: 'NASA Chandra X-ray Observatory 갤러리 보기',
    source: 'https://www.nasa.gov/gallery/great-observatories-chandra-x-ray-observatory/',
  },
  horoscope: {
    tag: 'PERSONAL CONSTELLATION',
    title: `${zodiac.value.name}, 오늘의 별자리 노트`,
    lead: '별자리는 미래를 정답처럼 말하기보다 오늘의 마음을 천천히 들여다보게 하는 작은 질문에 가까워요.',
    symbol: zodiac.value.symbol,
    facts: [
      { label: '오늘의 흐름', text: '빠르게 결정하기보다 한 번 더 관찰할수록 좋은 선택이 선명해집니다.' },
      { label: '관계의 힌트', text: '먼저 건네는 짧은 안부가 생각보다 긴 대화로 이어질 수 있어요.' },
      { label: '행운의 단서', text: `${dailyLuck.value.color.name} · 숫자 ${dailyLuck.value.number} · ${dailyLuck.value.item}` },
    ],
  },
  moon: {
    tag: `LUNAR PHASE · ${moonInfo.value.phaseName} · ${moonInfo.value.illumination}%`,
    title: `${moonInfo.value.phaseName}, 별빛과 달빛의 균형`,
    lead: moonInfo.value.guidance,
    symbol: '◐',
    facts: [
      { label: '현재 위상', text: `${moonInfo.value.phaseName} · 밝기 ${moonInfo.value.illumination}% · ${moonInfo.value.directionLabel}` },
      { label: '추천 시간', text: moonInfo.value.recommendation },
      { label: `${weatherStore.selectedCity.name} 관측 팁`, text: weatherStore.selectedCity.tip },
    ],
    sourceLabel: 'Stellarium에서 달과 별의 위치 확인하기',
    source: weatherStore.stellariumUrl,
  },
  observation: {
    tag: 'LOCAL OBSERVATION GUIDE',
    title: `${weatherStore.selectedCity.name}에서 더 많은 별을 만나는 법`,
    lead: `오늘의 관측 지수는 ${weatherStore.selectedCity.skyScore}점입니다. 날씨와 빛 공해, 시야 적응 시간을 함께 고려해 보세요.`,
    symbol: '⌖',
    facts: [
      { label: '시야 적응', text: '밝은 휴대폰 화면을 끄고 15분 정도 기다리면 눈이 어둠에 적응해 더 희미한 별까지 볼 수 있어요.' },
      { label: '방향 찾기', text: astronomyStore.visiblePlanet.positionLabel },
      { label: '지역별 팁', text: weatherStore.selectedCity.tip },
    ],
    sourceLabel: '선택 위치의 실제 밤하늘 열기',
    source: weatherStore.stellariumUrl,
  },
  clusterNews: {
    ...astronomyStore.deepSkyNews.cluster,
  },
  nebulaNews: {
    ...astronomyStore.deepSkyNews.nebula,
  },
  galaxyNews: {
    ...astronomyStore.deepSkyNews.galaxy,
  },
}))

function openDetail(type) {
  selectedDetail.value = { ...detailContent.value[type], type }
}

function closeDetail() {
  selectedDetail.value = null
  if (route.name === 'weather-detail') void router.push({ name: 'weather' })
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return
  if (wishMessage.value) return
  closeDetail()
}

function scheduleMeteor(delay = 3000 + Math.random() * 3500) {
  window.clearTimeout(meteorTimer)
  meteorTimer = window.setTimeout(() => {
    meteor.value = {
      id: meteor.value.id + 1,
      visible: true,
      top: -7 + Math.random() * 50,
      left: 62 + Math.random() * 32,
      travelX: -(44 + Math.random() * 34),
      travelY: 36 + Math.random() * 38,
      angle: 137 + Math.random() * 20,
      length: 72 + Math.random() * 88,
      glow: 0.75 + Math.random() * 0.65,
      duration: 1.45 + Math.random() * 1.5,
    }
  }, delay)
}

function missMeteor() {
  meteor.value.visible = false
  scheduleMeteor(7000 + Math.random() * 9000)
}

function catchMeteor() {
  meteor.value.visible = false
  wishMessage.value = {
    tip: dailyLuck.value.tip,
    color: dailyLuck.value.color,
    item: dailyLuck.value.item,
    number: dailyLuck.value.number,
  }
  scheduleMeteor(9000 + Math.random() * 9000)
}

function closeWish() {
  wishMessage.value = ''
}

onMounted(() => {
  scheduleMeteor()
  astronomyStore.startClock()
  window.addEventListener('keydown', handleKeydown)
  void weatherStore.initializeAllCurrent()
  weatherRefreshTimer = window.setInterval(() => {
    void weatherStore.initializeAllCurrent({ force: true })
  }, 10 * 60 * 1000)
})
onBeforeUnmount(() => {
  window.clearTimeout(meteorTimer)
  window.clearInterval(weatherRefreshTimer)
  astronomyStore.stopClock()
  window.removeEventListener('keydown', handleKeydown)
})

watch(defaultCityId, (cityId) => {
  if (weatherStore.weatherList.some((city) => city.id === cityId)) weatherStore.selectedCityId = cityId
})

function openWeatherDetail(city) {
  void router.push({ name: 'weather-detail', params: { cityId: city.id } })
}

function moveTo(tab) {
  const target = tabs.find((item) => item.id === tab)?.to || '/'
  void router.push(target)
}

provide(stellaExperienceKey, {
  configStore,
  userSettingsStore,
  weatherStore,
  astronomyStore,
  birthday,
  birthTime,
  birthPlace,
  defaultCityId,
  tabs,
  route,
  router,
  activeTab,
  wishMessage,
  selectedDetail,
  meteor,
  seasonSets,
  zodiacStarMaps,
  happinessTips,
  luckyColors,
  luckyItems,
  dailyLuck,
  meteorTimer,
  zodiac,
  zodiacConstellation,
  astroSeekUrl,
  today,
  seasonLabel,
  starField,
  visibleSky,
  moonInfo,
  moonLightPath,
  detailContent,
  createLuckSeed,
  getMoonPhaseName,
  formatCityTime,
  openDetail,
  closeDetail,
  handleKeydown,
  scheduleMeteor,
  missMeteor,
  catchMeteor,
  closeWish,
  openWeatherDetail,
  moveTo,
})
</script>

<template>
  <slot />
</template>
