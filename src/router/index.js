import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { tab: 'home', title: 'Stella' },
  },
  {
    path: '/weather',
    name: 'weather',
    component: () => import('@/views/WeatherHomeView.vue'),
    meta: { tab: 'weather', title: '지역별 날씨' },
  },
  {
    path: '/weather/favorites',
    name: 'weather-favorites',
    component: () => import('@/views/WeatherFavoritesView.vue'),
    meta: { tab: 'weather', title: '즐겨찾는 지역 날씨' },
  },
  {
    path: '/weather/:cityId',
    name: 'weather-detail',
    component: () => import('@/views/WeatherDetailView.vue'),
    meta: { tab: 'weather', title: '날씨 상세' },
  },
  {
    path: '/stories',
    name: 'stories',
    component: () => import('@/views/StoriesView.vue'),
    meta: { tab: 'stories', title: '행성 이야기' },
  },
  {
    path: '/horoscope',
    name: 'horoscope',
    component: () => import('@/views/HoroscopeView.vue'),
    meta: { tab: 'horoscope', title: '별자리 운세' },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { tab: 'settings', title: '설정' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/WeatherAboutView.vue'),
    meta: { tab: 'about', title: '서비스 소개' },
  },
  {
    path: '/labs/axios-crud',
    name: 'axios-crud-lab',
    component: () => import('@/views/labs/AxiosCrudView.vue'),
    meta: { tab: 'lab', title: 'Axios CRUD 실습' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { tab: 'not-found', title: '페이지를 찾을 수 없음' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Stella` : 'Stella'
})

export default router
