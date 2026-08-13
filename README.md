# Stella Weather Project

> Vue 3 강의의 Weather Hands-on을 단계별 예제에서 끝내지 않고, 라우팅·상태 관리·실제 API·UI 라이브러리·테스트·배포까지 하나의 서비스 구조로 발전시킨 누적 과제입니다.

기존 `../weather_project`의 별빛 배경, 날씨 카드, 관측 플래너, 세계 하늘, 태양계, 별자리 운세 디자인과 콘텐츠를 유지하면서 책임이 한 파일에 몰리지 않도록 재구성했습니다. 이 폴더만 독립적으로 실행되며 원본 프로젝트는 수정하지 않습니다.

## 목차

1. [실행 방법](#1-실행-방법)
2. [과제 요구사항 반영 결과](#2-과제-요구사항-반영-결과)
3. [설계 목표와 판단 기준](#3-설계-목표와-판단-기준)
4. [전체 폴더 구조](#4-전체-폴더-구조)
5. [애플리케이션 시작과 공통 화면](#5-애플리케이션-시작과-공통-화면)
6. [라우팅 설계](#6-라우팅-설계)
7. [컴포넌트 설계](#7-컴포넌트-설계)
8. [Composable 설계](#8-composable-설계)
9. [Pinia Store 설계](#9-pinia-store-설계)
10. [Axios와 외부 API 설계](#10-axios와-외부-api-설계)
11. [Composition API 사용 기준](#11-composition-api-사용-기준)
12. [주요 사용자 흐름](#12-주요-사용자-흐름)
13. [UI 라이브러리와 외부 라이브러리](#13-ui-라이브러리와-외부-라이브러리)
14. [검증·예외 처리·접근성](#14-검증예외-처리접근성)
15. [테스트와 코드 품질](#15-테스트와-코드-품질)
16. [알려진 범위와 보안](#16-알려진-범위와-보안)
17. [배포](#17-배포)

## 1. 실행 방법

Node.js `^20.19.0` 또는 `>=22.12.0`이 필요합니다.

```bash
cd weather_project2
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에 OpenWeatherMap API 키를 입력합니다.

```dotenv
VITE_OPENWEATHER_API_KEY=your_openweather_api_key
```

현재 작업 폴더에는 로컬 실행용 `.env.local`이 있지만 `*.local`은 `.gitignore` 대상이므로 Git에 포함되지 않습니다. `.env.example`에는 변수 이름만 제공해 다른 환경에서도 같은 방식으로 설정할 수 있게 했습니다.

검증 명령은 다음과 같습니다.

```bash
npm run lint
npm run test
npm run build
npm run preview
```

## 2. 과제 요구사항 반영 결과

강의자료의 Hands-on은 각각 별개의 새 과제가 아니라 이전 결과에 기능을 누적하는 과정입니다. 따라서 초기 Mockup의 단순 `alert` 같은 부분은 이후 Router 과제에서 동적 상세 페이지로 발전시켰고, 초기 컴포넌트의 로컬 데이터는 Store 과제에서 Pinia로 승격했습니다.

### 2.1 Weather Mockup: Vue Syntax

| 세부 요구사항 | 최종 적용 | 확인 위치와 판단 |
|---|---|---|
| 배열을 `v-for`로 반복하고 `key` 지정 | 반영 | `WeatherParent.vue`가 페이지에 해당하는 도시를 반복하고 `:key="city.id"`로 식별합니다. `WeatherCard` 파일을 한 번 import해도 런타임에서는 도시 수만큼 재사용됩니다. |
| 온도에 따른 `v-if` 조건부 렌더링 | 반영 | `WeatherCard.vue`에서 원본 섭씨값 `cityItem.temp >= 25`를 기준으로 더움/선선함 칩을 나눕니다. 화씨 설정일 때도 판정 기준이 바뀌지 않도록 표시만 변환합니다. |
| 입력 양방향 처리와 한글 검색 | 반영 | `SearchBar.vue`는 자식이 값을 직접 소유하지 않고 `currentQuery` prop과 `update-query` emit으로 부모와 동기화합니다. `WeatherParent.vue`의 `searchQuery`가 실제 상태이며 한글·공백·초성 검색은 `utils/koreanSearch.js`가 담당합니다. 설정과 페이지네이션에는 `v-model`을 직접 사용합니다. |
| 카드 클릭 시 선택 상태 갱신 | 반영 | 카드의 `select-card` emit이 View를 거쳐 `weatherStore.selectCity()` action으로 전달되고 선택 도시, 안내 문구, 배경 accent가 함께 갱신됩니다. |
| 상세 버튼 이벤트 버블링 방지 | 반영 | `WeatherCard.vue`의 `@click.stop`으로 카드 선택 이벤트와 상세 이동이 동시에 실행되지 않게 했습니다. |
| 상세 내용을 alert로 표시 | 발전 적용 | Mockup 단계의 alert는 Router 단계 요구에 맞춰 `router.push({ name: 'weather-detail' })`로 교체했습니다. URL로 다시 열 수 있고 뒤로 가기와 직접 접근이 가능한 실제 페이지가 되었습니다. |
| 본인만의 데이터와 UI 추가 | 반영 | 전국 45개 관측 지점, 즐겨찾기, 페이지네이션, 일출·일몰, 관측 점수, 상세 예보와 Stellarium 연결을 추가했습니다. |

### 2.2 Weather Composition API

| 세부 요구사항 | 최종 적용 | 확인 위치와 판단 |
|---|---|---|
| `searchQuery`, 선택 도시, 날씨 배열을 반응형으로 관리 | 반영 | 검색어와 페이지는 `WeatherParent.vue`의 local `ref`, 선택 도시와 날씨 배열은 여러 Route가 공유하므로 `weatherStore`의 state로 승격했습니다. |
| `computed`로 검색 결과 필터링 | 반영 | `filteredWeatherList`, `paginatedWeatherList`, `suggestionList`, `totalPages`가 원본 배열을 수정하지 않고 파생됩니다. |
| `watch`로 선택 도시 감시 | 반영 | `WeatherParent.vue`가 `selectedCityId`라는 명시적 대상을 감시해 검색 일관성과 접근성 선택 안내를 갱신합니다. `WeatherDetailView.vue`도 동적 Route의 `cityId` 변화만 감시해 상세 데이터를 다시 읽습니다. |
| `watchEffect`로 검색어 자동 추적 | 반영 | `WeatherParent.vue`는 검색어·필터 결과·현재 페이지를 자동 추적해 결과 문구를 갱신합니다. `useWorldSkyExplorer.js`도 국가/도시 검색어와 검색 결과 개수를 자동 추적합니다. |
| 전체/일치/없음 상태 표시 | 반영 | 검색어가 없으면 전국 목록, 있으면 일치 목록, 결과가 없으면 빈 상태 문구를 렌더링합니다. |
| 개인적인 반응형 기능 추가 | 반영 | 검색 시 페이지를 1쪽으로 되돌리고, 결과 수가 줄면 현재 페이지를 유효 범위로 보정하며, 즐겨찾기 도시를 우선 정렬합니다. |

`watchEffect`는 강의 화면처럼 콘솔 출력만 하기보다 실제 사용자에게 필요한 결과 상태를 만드는 데 사용했습니다. 날씨 검색 결과는 화면에 보이고, 세계 지도 검색 결과는 `aria-live` 영역을 통해 화면 읽기 도구에도 전달됩니다.

### 2.3 Weather Component

| 강의 컴포넌트 | 최종 책임 | 통신 방법 |
|---|---|---|
| `WeatherParent.vue` | 검색어, 필터링, 페이지네이션, 선택 감시, 카드 반복 조합 | 아래로 props, 위로 `select-city`/`show-detail` emits |
| `BaseDashboardCard.vue` | 검색/목록에 공통인 카드 표면과 header/default/footer slot | named slot과 default slot |
| `SearchBar.vue` | 검색 입력과 추천 목록 표현 | `currentQuery`/`results` props, `update-query`/`select-city` emits |
| `WeatherCard.vue` | 도시 하나의 날씨, 조건 칩, 즐겨찾기, 상세 버튼 표현 | `cityItem` 등 props, `select-card`/`click-detail`/`toggle-favorite` emits |

네 파일은 모두 `<style scoped>`를 사용합니다. `WeatherDashboard.vue`는 일반 날씨와 즐겨찾기 Route가 같은 조합을 재사용할 수 있게 추가한 상위 표현 컴포넌트입니다.

### 2.4 Weather Router

| 세부 요구사항 | 적용 결과 |
|---|---|
| 라우터 등록 | `main.js`의 `app.use(router)` |
| `RouterLink`와 `RouterView` | `StellaNavigation.vue`, `App.vue` |
| 지연 로딩 | 모든 View를 `() => import(...)`로 등록 |
| Programmatic Navigation | `useWeatherDashboard.js`가 도시 상세로 `router.push` |
| 동적 상세 Route | `/weather/:cityId`; `WeatherDetailView.vue`가 param을 읽고 Store action 호출 |
| About·추가 View | Home, Weather, Favorites, Stories, Horoscope, Settings, About, Lab |
| Catch-all Route | `/:pathMatch(.*)*` → `NotFoundView.vue` |

### 2.5 Weather Store

| 세부 요구사항 | 적용 결과 |
|---|---|
| 단위 state | `configStore.unit` |
| 단위 getter | `configStore.unitSymbol` |
| 단위 action | `setUnit`, `toggleUnit`, `convertTemperature`, `formatTemperature` |
| Navigation 옆 토글 | `StellaNavigation.vue` 안의 `UnitToggler.vue` |
| 메인/상세 단위 적용 | 모든 표시 컴포넌트가 `configStore.formatTemperature()` 사용 |
| 추가 Store | 날씨, 즐겨찾기, 사용자 설정, 천문 상태, CRUD Store로 도메인별 분리 |

### 2.6 Axios, UI Library, Refinement

| 요구사항 | 적용 결과 |
|---|---|
| Axios 설치·사용 | Axios instance를 API별로 분리하고 모든 외부 HTTP 요청을 `async/await`로 처리 |
| 실제 OpenWeatherMap 데이터 | Current Weather, 5 Day / 3 Hour Forecast, Air Pollution 사용 |
| OpenWeatherMap 추가 API | 현재 날씨 외 예보·공기질을 상세 화면에 결합 |
| 기타 외부 API | Open-Meteo 예보·공기질·지오코딩, JSONPlaceholder, Stellarium/NASA 외부 링크 |
| 외부 UI Library | Element Plus의 Select, Date/Time Picker, Switch, Pagination, Alert, Skeleton, Empty, Tag, Button |
| 완성도 보완 | Astronomy Engine, d3-geo, world-atlas, topojson-client, 반응형 스타일, 테스트, README, SPA 배포 설정 |

## 3. 설계 목표와 판단 기준

### 3.1 계층별 책임

```text
사용자
  ↓
Route View              URL 단위 페이지 조합
  ↓
Feature Component       화면 표현, props, emits, local UI state
  ↓
Composable / Pinia      재사용 흐름 / Route 간 공유 상태
  ↓
API Service             Axios 요청과 endpoint 세부사항
  ↓
Mapper / Data           응답 정규화 / 변하지 않는 기준 데이터
```

위 방향을 유지하면 UI 컴포넌트가 API URL이나 API 키를 알 필요가 없고, API 응답 형식이 바뀌어도 mapper와 service 중심으로 수정할 수 있습니다.

### 3.2 상태를 어디에 둘지 정한 기준

| 상태 종류 | 배치 | 예시 | 이유 |
|---|---|---|---|
| 한 화면에서만 잠깐 필요한 값 | local `ref`/`reactive` | 검색어, 페이지, 설정 draft | 전역 Store에 넣으면 결합도와 초기화 규칙만 늘어납니다. |
| 다른 값에서 계산 가능한 값 | `computed` | 검색 결과, 별자리, 선택 도시, 페이지 수 | 원본 state를 중복 저장하지 않아 불일치를 막습니다. |
| 특정 값의 변경에만 반응할 작업 | `watch` | Route cityId 조회, 선택 도시 안내 | 이전 값과 새 값을 알 수 있고 실행 조건이 분명합니다. |
| 여러 반응형 의존성을 자동 추적할 작업 | `watchEffect` | 검색 결과 안내 문구 | 의존성을 중복 나열하지 않아 파생 부수효과가 단순해집니다. |
| 여러 Route가 함께 쓰는 도메인 상태 | Pinia | 날씨 cache, 단위, 즐겨찾기, 설정 | prop drilling을 줄이고 action을 단일 진입점으로 만듭니다. |
| 새로고침 뒤에도 남아야 하는 사용자 선택 | `localStorage` | 단위, 즐겨찾기 ID, 저장된 설정 | API 데이터 전체가 아니라 작은 사용자 선택만 영속화합니다. |

### 3.3 컴포넌트 분리 기준

모든 `div`를 파일로 나누지는 않았습니다. 다음 중 하나가 있을 때 컴포넌트 경계로 정했습니다.

- 두 Route 이상에서 재사용한다.
- 독립적인 상태나 이벤트가 있다.
- 템플릿과 스타일이 충분히 커서 독립적으로 변경될 가능성이 높다.
- API/천문 계산처럼 화면 표현과 다른 변경 이유가 있다.
- 부모가 데이터 조합을, 자식이 표현을 담당하면 props/emits 계약이 명확해진다.

따라서 한 번만 놓이는 `ObservationPlanner`도 독립적인 API 흐름과 UI가 있어 의미 있는 컴포넌트입니다. 반대로 문구 한 줄은 별도 컴포넌트로 만들지 않았습니다.

## 4. 전체 폴더 구조

```text
weather_project2/
├── public/
│   ├── _redirects                 # Netlify SPA 직접 접근 fallback
│   └── favicon.ico
├── tests/
│   ├── cities.test.js             # 도시 ID·좌표·울산/거제 데이터 검증
│   ├── userSettings.test.js       # 별자리 경계일과 설정 기본값 검증
│   └── weatherMappers.test.js     # API 정규화와 날씨 문구 검증
├── src/
│   ├── api/
│   │   ├── openWeatherClient.js   # OpenWeather Axios instance와 API 키 검사
│   │   ├── openWeatherApi.js      # 현재 날씨·5일 예보·공기질 endpoint
│   │   ├── openMeteoApi.js        # 보조 예보·관측 플래너·지오코딩
│   │   └── jsonPlaceholderApi.js  # CRUD 실습 endpoint
│   ├── assets/                    # 폰트, NASA/행성 이미지, 전역 스타일
│   ├── components/
│   │   ├── common/                # 여러 Route 공통 UI
│   │   ├── experience/            # 전 Route의 별 배경과 overlay
│   │   ├── home/                  # 홈 섹션
│   │   ├── weather/               # 강의 Weather 컴포넌트 계층
│   │   ├── stories/               # 세계 지도·태양계·심우주
│   │   ├── horoscope/             # 별자리·운세·출생 프로필
│   │   ├── settings/              # 설정 행 레이아웃
│   │   └── labs/                  # Axios CRUD 표현 컴포넌트
│   ├── composables/
│   │   ├── useWeatherDashboard.js # 날씨 Route 공통 연결 로직
│   │   ├── useObservationPlanner.js
│   │   ├── useWorldSkyExplorer.js
│   │   └── stellaExperienceContext.js
│   ├── config/navigation.js       # 내비게이션의 단일 기준
│   ├── data/
│   │   ├── cities.js              # 전국 45개 위치 메타데이터와 mock seed
│   │   ├── countries.js           # 국가 ISO/번역 메타데이터
│   │   └── observatories.js       # 천문대·프로그램 기준 데이터
│   ├── router/index.js            # lazy Route, meta, 404, scroll
│   ├── stores/                    # Pinia 도메인 Store
│   ├── utils/
│   │   ├── koreanSearch.js        # 한글 정규화·초성 검색
│   │   └── weatherMappers.js      # 외부 응답을 공통 모델로 변환
│   ├── views/                     # Route 단위 페이지 조합
│   ├── App.vue                    # 앱 shell
│   └── main.js                    # Vue bootstrap
├── .env.example
├── package.json
├── vercel.json                    # Vercel SPA rewrite
└── vite.config.js
```

`data`와 `api`를 분리한 이유도 중요합니다. 도시 이름·좌표처럼 앱의 기준이 되는 값은 `data`, 네트워크 요청은 `api`, 서버 응답을 화면 모델로 바꾸는 계산은 `utils`에 둡니다. 이 세 종류를 섞지 않아 하드코딩된 위치와 실시간 날씨를 구분할 수 있습니다.

## 5. 애플리케이션 시작과 공통 화면

### `main.js`

Vue 앱을 생성하고 Pinia, Vue Router, Element Plus를 한 번만 등록합니다. 전역 CSS와 Element Plus dark 변수도 여기서 불러옵니다. 개별 컴포넌트가 플러그인을 다시 초기화하지 않게 하는 앱의 composition root입니다.

### `App.vue`

`App.vue`는 다음의 shell 책임만 가집니다.

- 선택 도시의 accent를 CSS 변수로 제공
- 공통 별 배경 렌더링
- `StellaNavigation`과 `RouterView` 배치
- 공통 overlay와 footer 배치

Home, Stories, Horoscope의 실제 콘텐츠를 App에 두지 않았기 때문에 Route 지연 로딩의 의미가 유지됩니다. 예를 들어 무거운 세계 지도 모듈은 `/stories`를 방문할 때 로드됩니다.

### Experience Provider

`StellaExperienceProvider.vue`는 Route가 바뀌어도 유지되어야 하는 유성, 소원, 공통 상세 overlay, 현재 천문 시각과 같은 “경험 상태”를 소유합니다. `provide`로 필요한 값과 action을 공급하고, 자식은 `useStellaExperience()`로 주입받습니다.

Pinia와 Provider를 구분한 이유는 다음과 같습니다.

- 날씨·설정처럼 앱 도메인 전역 상태는 Pinia와 개발 도구에서 추적합니다.
- Provider 아래에서만 의미 있는 일시적 overlay 동작은 Context에 둡니다.
- 여러 단계의 props 전달을 줄이되 모든 local UI 상태를 전역 Store로 만들지 않습니다.

## 6. 라우팅 설계

| URL | 이름 | View | 이 Route가 존재하는 이유 |
|---|---|---|---|
| `/` | `home` | `HomeView` | 현재 하늘, 오늘 밤 추천, 달, 관측 플래너를 조합하는 시작 화면 |
| `/weather` | `weather` | `WeatherHomeView` | 전국 도시 검색과 날씨 카드 탐색 |
| `/weather/favorites` | `weather-favorites` | `WeatherFavoritesView` | 같은 대시보드를 즐겨찾기 데이터만으로 재사용 |
| `/weather/:cityId` | `weather-detail` | `WeatherDetailView` | URL의 도시 ID를 기준으로 상세 API cache 조회 |
| `/stories` | `stories` | `StoriesView` | 세계 하늘, 태양계, NASA 심우주 콘텐츠 조합 |
| `/horoscope` | `horoscope` | `HoroscopeView` | 저장된 생일과 출생 정보 기반 콘텐츠 |
| `/settings` | `settings` | `SettingsView` | 사용자 설정을 draft로 편집·검증·저장 |
| `/about` | `about` | `WeatherAboutView` | 서비스 및 기술 구조 소개 |
| `/labs/axios-crud` | `axios-crud-lab` | `AxiosCrudView` | JSONPlaceholder 학습 코드를 실제 날씨 도메인과 격리 |
| 그 외 | `not-found` | `NotFoundView` | Catch-all 404와 안전한 복귀 링크 |

### 라우팅에 적용한 세부 설계

- 모든 View는 `component: () => import(...)`로 지연 로딩합니다.
- `meta.tab`은 상세·즐겨찾기에서도 날씨 탭을 유지하는 내비게이션 기준입니다.
- `meta.title`과 `router.afterEach`로 브라우저 제목을 Route마다 바꿉니다.
- `scrollBehavior`는 새 페이지 이동 시 상단에서 시작하게 합니다.
- 상세 이동은 문자열 URL 조합보다 named route와 params를 사용해 경로 변경에 강하게 했습니다.
- `WeatherDetailView`는 `watch(cityId, ...)`를 사용하므로 같은 컴포넌트에서 param만 바뀌어도 새 도시를 조회합니다.

Vue Router는 브라우저 안의 클라이언트 라우터이지 별도의 백엔드 라우팅 서버가 아닙니다. `createWebHistory` 사용 시 `/weather/city_01`을 새로고침하면 정적 서버가 해당 파일을 찾으려 하므로, `vercel.json`과 `public/_redirects`에서 모든 경로를 `index.html`로 돌려주는 서버 fallback을 추가했습니다.

## 7. 컴포넌트 설계

### 7.1 Weather 컴포넌트

| 컴포넌트 | 책임 | 추가·분리한 이유 |
|---|---|---|
| `WeatherDashboard` | 페이지 제목, API 반영 상태, WeatherParent 조합 | 일반 목록과 즐겨찾기 Route가 제목·데이터만 달리해 같은 화면을 재사용하도록 만들었습니다. |
| `WeatherParent` | 검색/필터/정렬/페이지네이션, 카드 반복, 선택 감시 | 강의의 부모 컴포넌트 역할을 유지하되 API 공유 상태는 Store에 위임했습니다. |
| `BaseDashboardCard` | 공통 카드 표면과 slot 영역 | 내용을 모르는 layout 컴포넌트라 검색·목록 외에도 재사용 가능하고, slot 학습 조건을 보여줍니다. |
| `SearchBar` | 제어 입력과 추천 목록 | 부모의 검색 state를 prop으로 받고 변경 의도만 emit해 단방향 데이터 흐름을 지킵니다. action slot에는 즐겨찾기 Route 버튼이 들어갑니다. |
| `WeatherCard` | 도시 하나의 온도, 상태, 관측값, 일출·일몰, 버튼 | 같은 템플릿을 45개 도시에 반복하며 선택/상세/즐겨찾기 행동을 부모에 알립니다. |

### 7.2 Common 컴포넌트

| 컴포넌트 | 책임과 재사용 이유 |
|---|---|
| `PageTitle` | eyebrow, 제목, 설명의 타이포그래피를 Weather, Settings, About, 404, Lab에 통일합니다. |
| `StellaNavigation` | RouterLink, 현재 탭, 선택 도시, 단위 토글을 한 곳에서 관리합니다. Route 표시는 router meta를 기준으로 합니다. |
| `UnitToggler` | configStore action을 호출하는 작은 UI로 단위 전환의 표현을 내비게이션에서 분리합니다. |

### 7.3 Experience 컴포넌트

| 컴포넌트 | 책임과 분리 이유 |
|---|---|
| `StellaExperienceProvider` | Route 공통 천문 계산·소원·유성·상세 overlay 상태를 제공하는 orchestration 컴포넌트입니다. |
| `ExperienceBackground` | 별, 별자리, 유성 등 배경 표현만 담당해 페이지 콘텐츠와 z-index/애니메이션 책임을 분리합니다. |
| `ExperienceOverlays` | 상세 dialog와 소원 UI를 렌더링해 App shell을 간결하게 유지합니다. |

### 7.4 Home 컴포넌트

| 컴포넌트 | 책임과 분리 이유 |
|---|---|
| `SkyHero` | 선택 도시와 오늘의 하늘을 소개하는 첫 화면입니다. |
| `CurrentSkyCard` | API 현재 날씨와 관측 상태를 한 카드로 표현합니다. |
| `TonightHighlights` | 오늘 밤 볼거리 목록을 반복 렌더링하고 상세 overlay를 엽니다. |
| `MoonPhaseCard` | Astronomy Engine의 달 위상·조도 결과를 시각화합니다. |
| `ObservationPlanner` | 날짜별 장소 비교와 위치별 16일 비교 입력/결과를 렌더링합니다. 계산과 요청은 composable에 둡니다. |

Home을 다섯 컴포넌트로 나눈 것은 각 섹션의 데이터와 변경 이유가 다르기 때문입니다. 예를 들어 달 계산을 수정해도 관측 플래너 템플릿을 건드릴 필요가 없습니다.

### 7.5 Stories 컴포넌트

| 컴포넌트 | 책임과 분리 이유 |
|---|---|
| `WorldSkyExplorer` | 지구본 SVG, 국가/도시 검색, 국가 확대, 도시 날씨와 천문대 정보를 표현합니다. 복잡한 계산은 `useWorldSkyExplorer`에 위임합니다. |
| `SolarSystemExplorer` | 행성 궤도와 선택 행성 설명을 표현합니다. 행성 데이터와 선택 상태는 astronomyStore에서 가져옵니다. |
| `CosmicStoryGrid` | NASA 심우주 이미지와 설명 카드를 반복합니다. |

세계 지도에서 “선택한 국가”가 실제 이름처럼 표시되던 오류는 `world-atlas`의 일부 특수 경계에 ISO 숫자 코드/국가 메타데이터가 없는데도 검색 대상으로 포함된 것이 원인이었습니다. 이제 Atlas feature 중 `countries.js`의 메타데이터와 ID가 일치하는 국가만 검색·선택하며, 선택 함수에도 방어 조건을 두었습니다. 검색어는 실제 한국어 국가명으로 유지됩니다.

### 7.6 Horoscope 컴포넌트

| 컴포넌트 | 책임과 분리 이유 |
|---|---|
| `ZodiacHero` | 저장된 생일을 태양궁 별자리와 기간으로 연결해 대표 성도를 표시합니다. |
| `DailyFortune` | 날짜와 생일 seed로 일관된 오늘의 콘텐츠를 구성합니다. |
| `NatalProfileCard` | 생년월일, 선택적 출생 시각·지역과 외부 정밀 차트 링크를 보여줍니다. |

별자리 경계는 과제 이미지의 기간표와 같은 12개 경계일을 `userSettingsStore`의 순수 함수 `getZodiac()`에 두었습니다. 8월 18일은 사자자리처럼 경계 전후를 테스트할 수 있습니다.

### 7.7 Settings와 Lab 컴포넌트

| 컴포넌트 | 책임과 분리 이유 |
|---|---|
| `SettingRow` | 번호·제목·설명·control slot의 6개 설정 행을 같은 grid로 정렬합니다. |
| `PostPracticeCard` | 게시글 한 개의 편집/삭제 UI를 반복하고 이벤트 payload를 검증합니다. |

`SettingsView`는 각 입력을 즉시 Store에 연결하지 않습니다. local `reactive` draft에서 편집한 뒤 저장 시 검증을 통과한 값만 Store와 localStorage에 반영합니다. 이 구조 덕분에 저장하지 않은 입력이 다른 페이지에 즉시 적용되는 문제를 막습니다.

## 8. Composable 설계

Composable은 “템플릿 없이 재사용 가능한 Composition API 로직”입니다. 컴포넌트 안에 모든 계산과 요청을 두면 화면 코드가 길어지고 테스트와 재사용이 어려워집니다. 반대로 모든 값을 Store에 넣으면 한 Route에서만 필요한 임시 상태까지 전역이 됩니다. 그 사이의 역할을 composable이 담당합니다.

### `useWeatherDashboard`

- WeatherHome과 WeatherFavorites가 사용하는 Store → props 변환을 한 곳에 둡니다.
- 선택은 `weatherStore.selectCity`, 상세는 named route `router.push`로 연결합니다.
- 두 View에서 같은 event handler와 긴 props 목록을 복사하지 않게 합니다.

이점은 두 Route의 동작이 함께 유지된다는 점입니다. 상세 이동 규칙이 바뀌어도 composable 한 곳만 수정합니다.

### `useObservationPlanner`

- `plannerMode`, 날짜, 도시, loading/error/result 같은 이 기능만의 state를 소유합니다.
- 날짜 기준에서는 전국 45개 위치를 8개씩 나눠 `Promise.allSettled`로 비교합니다.
- 위치 기준에서는 선택 도시의 다음 16일 밤을 비교합니다.
- 구름 45점, 강수 20점, 가시거리 15점, 바람 10점, 습도 5점, 달 밝기 5점의 합으로 관측 점수를 계산합니다.
- 네트워크 실패 시 local 기본값과 Astronomy Engine의 달 밝기로 fallback을 만듭니다.

이 로직을 컴포넌트에서 분리해 템플릿은 입력과 결과 표현에 집중하고, 점수식이나 API 묶음 크기를 독립적으로 변경할 수 있습니다.

### `useWorldSkyExplorer`

- d3 정사영 projection, TopoJSON 국가 path, drag/zoom, 국가 검색, 국가 선택, 수도/도시 API 조회를 관리합니다.
- Atlas 국가와 ISO 메타데이터를 결합하고 지원되지 않는 특수 영역을 제외합니다.
- 국가를 선택하면 centroid와 실제 크기로 확대 배율을 계산합니다.
- 검색어와 `mapSearchResults`를 `watchEffect`로 자동 추적해 접근성 결과 문구를 갱신합니다.
- cleanup에서 animation frame과 pending request 순서를 정리합니다.

이 로직은 `/stories`에서만 필요하므로 Pinia 전역 상태로 만들지 않았습니다. Route 지연 로딩과 함께 지도 관련 라이브러리도 필요할 때만 로드하는 이점이 있습니다.

### `stellaExperienceContext`

`Symbol` injection key와 `useStellaExperience()`를 제공합니다. 자식이 Provider 밖에서 잘못 사용되면 즉시 명시적 오류를 내므로 암묵적인 `undefined` 오류보다 원인을 찾기 쉽습니다.

## 9. Pinia Store 설계

| Store | state | getter | action 및 설계 이유 |
|---|---|---|---|
| `weatherStore` | 45개 도시, 선택 ID, 상세 cache, source, loading/error, 요청 sequence | `selectedCity`, `selectedDetail`, `sunTimesByCity`, `sunInfo`, `stellariumUrl` | OpenWeather 우선 조회, Open-Meteo fallback, mock fallback, 도시 선택, cache 무효화. 날씨의 단일 기준입니다. |
| `configStore` | `unit` | `unitSymbol` | 단위 설정·전환·변환·표시. 모든 컴포넌트의 중복 화씨 계산을 없앱니다. |
| `favoriteStore` | 도시 ID 배열 | `count`, `hasFavorite` | toggle/clear와 localStorage 동기화. 변하는 날씨 객체 대신 안정적인 ID만 저장합니다. |
| `userSettingsStore` | 생일, 선택적 출생 시각/지역, 알림, 기본 도시 | `zodiac`, `settingsSnapshot` | sanitize, validate, save, reset. 공백은 `trim()`하고 잘못된 날짜·시간·도시 ID를 차단합니다. |
| `astronomyStore` | 현재 시간, 선택 행성, 행성/심우주 기준 데이터 | 실제 행성 위치, visible planet 등 | Astronomy Engine 계산과 태양계 선택을 공유합니다. |
| `postStore` | 게시글, loading/error/action 상태 | `hasPosts`, `postCount` | JSONPlaceholder GET/POST/PUT/DELETE를 화면 상태에 반영합니다. |

### Weather Store의 요청 안전성

- 현재 날씨는 네 도시씩 갱신해 한 번에 45개 연결을 만들지 않습니다.
- `Promise.allSettled`로 한 도시 실패가 전체 초기화를 중단하지 않게 합니다.
- 요청 key마다 sequence를 저장해 늦게 도착한 이전 응답이 최신 선택을 덮지 못하게 합니다.
- 상세 결과는 10분 cache로 같은 Route 재방문 시 불필요한 호출을 줄입니다.
- `sourceByCityId`로 OpenWeatherMap, Open-Meteo, mock 중 실제 표시 출처를 구분합니다.
- fallback 데이터가 있어도 UI에 API 반영 도시 수와 오류 상태를 알려 하드코딩 값을 실시간 값처럼 숨기지 않습니다.

## 10. Axios와 외부 API 설계

### 10.1 OpenWeatherMap: 과제의 기본 API

`api/openWeatherClient.js`가 다음 공통값을 가진 Axios instance를 만듭니다.

- `baseURL: https://api.openweathermap.org`
- timeout 10초
- JSON Accept header
- `.env.local` 키의 앞뒤 공백 제거와 누락 검사

`api/openWeatherApi.js`가 endpoint별 함수를 제공합니다.

| 함수 | Endpoint | 사용 목적 |
|---|---|---|
| `getCurrentWeather` | `/data/2.5/weather` | 45개 지역 카드의 현재 온도·습도·상태 |
| `getFiveDayForecast` | `/data/2.5/forecast` | 5일/3시간 상세 예보 |
| `getAirPollution` | `/data/2.5/air_pollution` | 미세먼지와 공기질 |

`units=metric`, `lang=kr`, 위도와 경도, API key는 service가 조립합니다. UI는 endpoint 문자열을 알지 못합니다.

OpenWeather의 유료 hourly/daily/climate endpoint와 bulk snapshot을 억지로 호출하지 않았습니다. 과제 핵심은 실제 OpenWeather 데이터를 사용하는 것이며, 무료 키에서 401/403이 날 수 있는 유료 API를 기본 흐름에 넣으면 앱 안정성이 낮아집니다. 장기 관측 비교에는 무료로 접근 가능한 Open-Meteo 16일 예보를 보조 API로 사용했습니다.

### 10.2 Open-Meteo: 보조 및 fallback API

- Forecast API: OpenWeather 실패 시 현재/5일 예보 보조
- Air Quality API: 보조 공기질
- Geocoding API: 세계 도시 검색과 좌표 확보
- 16-day Forecast: 날짜별 전국 장소와 위치별 밤 비교

OpenWeather API가 정상일 때 지역 날씨의 우선 출처는 항상 OpenWeatherMap입니다. Open-Meteo는 키 누락, 호출 한도, 일시 장애 또는 OpenWeather 무료 범위에 없는 장기 비교를 보완합니다.

### 10.3 응답 정규화

두 API는 필드 이름과 단위가 다릅니다. `utils/weatherMappers.js`가 둘을 아래 공통 도메인 모델로 변환합니다.

```text
detail
├── source / fetchedAt / warning
├── current   온도, 체감, 습도, 강수, 가시거리, 상태, 관측 점수
├── hourly[]  시각별 예보
├── daily[]   날짜별 최저/최고/강수
├── airQuality
└── sun       일출·일몰
```

컴포넌트는 서버별 응답 모양을 분기하지 않습니다. 날씨 문구도 mapper에서 정규화해 `온흐림` 같은 비표준 표현을 `흐림`으로 표시합니다.

### 10.4 부분 실패와 fallback

```text
OpenWeatherMap current/detail
  ├─ 성공 → 정규화 → Store cache
  └─ 실패 → Open-Meteo
                 ├─ 성공 → 정규화 → fallback 표시
                 └─ 실패 → local mock + 사용자 경고
```

상세 요청에서는 공기질 하나가 실패해도 현재 날씨와 예보까지 버리지 않도록 공기질 promise만 개별 처리합니다. 이 방식은 핵심 정보와 부가 정보의 중요도가 다르다는 판단을 코드에 반영한 것입니다.

### 10.5 Axios CRUD Lab

`/labs/axios-crud`는 JSONPlaceholder를 사용해 REST CRUD와 `async/await`를 눈으로 확인하는 독립 Route입니다.

- Service: GET, POST, PUT, DELETE
- Store: loading/error/action 상태와 응답 반영
- View: 입력과 상태 UI
- Card: 게시글 단위 수정/삭제 emit

JSONPlaceholder는 가상 서버라 성공 응답은 주지만 실제 DB는 영구 변경되지 않습니다. 새로고침하면 원본 GET 상태로 돌아온다는 점을 화면과 README에 명시했습니다. 날씨 서비스에 게시글 CRUD를 섞지 않은 이유는 학습 예제와 서비스 도메인의 책임을 구분하기 위해서입니다.

## 11. Composition API 사용 기준

### `ref`와 `reactive`

- 원시값이나 교체 가능한 값은 `ref`: 검색어, 현재 페이지, loading, 선택 ID
- 여러 입력을 함께 다루는 객체는 `reactive`: Settings의 draft와 fieldErrors

### `computed`

`computed`는 다른 반응형 값으로부터 계산 가능한 값을 저장하지 않고 표현합니다.

- 도시 검색 결과와 페이지 목록
- 선택 도시와 선택 상세 cache
- 별자리와 별자리 기간
- 단위가 반영된 온도
- 지구본 path와 검색 결과

computed로 검색과 선택을 처리하면 원본 배열이 보존되고 의존 값이 바뀔 때만 재평가됩니다.

### `watch`

`watch`는 감시 대상과 실행 시점을 명확히 제어해야 할 때 사용합니다.

- 선택 도시 ID가 바뀌면 선택 안내와 검색 상태 보정
- Route `cityId`가 바뀌면 새 상세 조회
- 설정 가능한 도시 ID 목록이 바뀌면 저장된 기본 도시 검증
- 저장된 기본 도시가 바뀌면 전역 선택 도시 동기화

### `watchEffect`

`watchEffect`는 callback 안에서 읽은 반응형 값을 자동으로 추적합니다.

- `WeatherParent`: `searchQuery`, `filteredWeatherList`, `currentPage`, `totalPages`를 읽어 검색 상태 문구 작성
- `useWorldSkyExplorer`: `mapSearchQuery`, `mapSearchResults`를 읽어 국가/도시 검색 결과 안내 작성

명확한 한 값의 변경에는 `watch`, 여러 파생값을 함께 읽는 동기화에는 `watchEffect`를 사용해 둘의 목적을 구분했습니다. API 요청처럼 실행 조건과 stale 응답 관리가 중요한 작업을 무조건 `watchEffect`에 넣지 않은 것도 의도적인 선택입니다.

### 생명주기

- `onMounted`: 현재 날씨 초기화, 관측 플래너 최초 실행
- `onBeforeUnmount`: timer, animation frame 같은 리소스 정리

컴포넌트가 사라진 뒤 timer나 animation이 남아 state를 변경하는 문제를 예방합니다.

## 12. 주요 사용자 흐름

### 12.1 지역 날씨 검색

```text
SearchBar input
  → update-query emit
  → WeatherParent.searchQuery
  → computed filteredWeatherList
  → v-for WeatherCard
  → watchEffect 검색 결과 안내
```

사용자가 카드를 선택하면 `select-card` emit이 `WeatherDashboard`와 View를 거쳐 Store action으로 전달됩니다. 검색 컴포넌트가 Store를 직접 변경하지 않기 때문에 재사용 가능하고 데이터 흐름을 추적하기 쉽습니다.

### 12.2 상세 Route

```text
WeatherCard 상세보기 @click.stop
  → show-detail emit
  → useWeatherDashboard.openCityDetail
  → router.push(name + cityId)
  → WeatherDetailView
  → weatherStore.fetchCityDetail
  → API service → mapper → cache → UI
```

URL이 데이터의 기준이므로 링크 공유, 새로고침, 뒤로 가기가 가능합니다. 존재하지 않는 cityId는 빈 상태와 목록 복귀 링크를 표시합니다.

### 12.3 세계 국가 검색

```text
검색어
  → computed 도시/국가 후보
  → 메타데이터가 검증된 국가만 노출
  → 결과 선택
  → 국가 centroid/크기로 회전·확대
  → 수도 또는 검색 도시 선택
  → 필요 시 Open-Meteo geocoding/weather
```

국가 메타데이터가 없는 지도 경계는 후보 생성과 최종 선택에서 이중 차단합니다. 이 검증이 “선택한 국가”라는 임시 문구가 실제 국가명처럼 나타나던 오류를 해결합니다.

### 12.4 관측 플래너

날짜 기준은 선택 날짜의 전국 위치를 비교하고, 위치 기준은 선택한 한 지역의 다음 16일을 비교합니다. 날짜 API가 일부 지역에서 실패해도 `Promise.allSettled`로 응답한 지역의 순위를 계속 계산합니다. 동일한 도시명이 여러 행정구역에 있을 때 날짜 순위가 같은 이름으로 가득 차지 않도록 대표 후보를 하나씩 남깁니다.

### 12.5 설정 저장

```text
Store snapshot
  → local reactive draft
  → Element Plus 입력
  → 저장 submit
  → validateDraft
  → sanitize(trim 포함)
  → Store + localStorage
```

태어난 지역과 태어난 시간은 선택 사항입니다. “시간 모름” 또는 “출생 지역 사용 안 함”을 선택하면 빈 문자열로 저장해 정밀 계산에서 제외할 수 있게 했습니다.

## 13. UI 라이브러리와 외부 라이브러리

| 라이브러리 | 사용 목적 | 직접 구현하지 않은 이유 |
|---|---|---|
| Element Plus | 날짜/시간/선택/스위치/페이지네이션/비동기 상태 UI | 키보드 처리와 다양한 상태를 검증된 컴포넌트로 제공하며 과제의 UI Library 조건을 만족합니다. |
| Axios | HTTP instance, params, timeout, response 처리 | API별 설정을 모으고 요청 코드를 일관되게 유지합니다. |
| Pinia | 도메인 전역 상태 | Vue 공식 권장 상태 관리 방식이며 getter/action 구조를 명확하게 보여줍니다. |
| Astronomy Engine | 달 위상·조도·행성 위치·일출입 계산 | 천문 계산식을 임의 근사하지 않고 검증된 계산 엔진을 사용합니다. |
| d3-geo | 지구본 정사영, path, centroid, 거리 | 지리 좌표를 SVG로 안정적으로 투영합니다. |
| world-atlas / topojson-client | 세계 경계 데이터와 GeoJSON 변환 | 거대한 국가 path를 수작업으로 관리하지 않습니다. |

Element Plus의 기본 흰색 스타일을 그대로 사용하지 않고 전역 dark 변수와 `:deep()` 스타일을 Stella의 glass 디자인에 맞췄습니다. 공통 폰트·색·카드 표면은 전역 CSS, 해당 컴포넌트에만 필요한 정렬은 scoped CSS에 둡니다.

## 14. 검증·예외 처리·접근성

### 입력 검증

- API 키는 읽을 때 `trim()`하고 빈 키를 명시적 error code로 처리합니다.
- 출생 지역은 저장 전 `trim()`합니다.
- 생년월일은 실제 달력 날짜인지 확인합니다.
- 출생 시각은 `HH:mm` 범위 또는 빈 값만 허용합니다.
- 기본 도시는 현재 도시 ID 목록에 있는지 확인합니다.
- 외부 도시 좌표는 유한한 숫자인지 확인한 뒤 API를 호출합니다.

### 접근성

- 검색 input에 label을 제공합니다.
- 카드 키보드 Enter 선택과 `focus-visible`을 지원합니다.
- 즐겨찾기 버튼은 `aria-pressed`와 도시별 label을 가집니다.
- `@click.stop`으로 중첩 행동을 분리합니다.
- 검색 결과와 선택 변화는 `role="status"`, `aria-live="polite"`로 알립니다.
- 로딩, 오류, 빈 데이터는 Element Plus Skeleton/Alert/Empty로 구분합니다.
- 외부 링크에는 `rel="noopener noreferrer"`를 사용합니다.

## 15. 테스트와 코드 품질

현재 테스트는 API 자체보다 오류가 나기 쉬운 순수 규칙을 우선 검증합니다.

- 도시 ID 중복과 좌표 유효성, 울산 전 지역·거제 포함 여부
- 별자리 경계일과 1998-08-18 사자자리 판정
- OpenWeather/Open-Meteo 응답 정규화
- 비표준 날씨 문구와 fallback 모델

```bash
npm run lint   # ESLint + Oxlint
npm run test   # Node test runner
npm run build  # Vite production build
```

API service와 mapper를 나눈 덕분에 다음 단계에서는 Axios 응답을 mock해 Store action까지 확장 테스트할 수 있습니다.

## 16. 알려진 범위와 보안

- 생년월일로 태양궁 별자리를 계산합니다.
- 출생 시각과 지역은 선택적으로 저장·표시하지만 정확한 상승궁과 하우스 계산은 아직 외부 정밀 차트 링크로 안내합니다.
- 운세 문구는 자기 성찰을 위한 UI 콘텐츠이며 과학적 예측이 아닙니다.
- OpenWeatherMap 무료 범위를 기준으로 Current, 5 Day / 3 Hour, Air Pollution을 사용합니다.
- API 장애 시 mock이 보이는 것은 의도된 resilience이지만 데이터 출처와 반영 도시 수를 화면에서 구분합니다.
- NASA 이미지와 설명의 원문은 Stories의 외부 출처 링크로 확인할 수 있습니다.

`.env.local`은 Git 유출을 막지만 `VITE_` 환경변수는 브라우저 번들에 포함되므로 완전한 서버 비밀이 아닙니다. 과제에서는 OpenWeather 키에 도메인·사용량 제한을 설정하고, 운영 서비스라면 백엔드 프록시 또는 서버리스 함수가 키를 보관해야 합니다.

## 17. 배포

### Vercel

- Root Directory: `weather_project2`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_OPENWEATHER_API_KEY`

`vercel.json`이 모든 Route를 `/index.html`로 rewrite합니다.

### Netlify 또는 다른 정적 서버

`public/_redirects`의 `/* /index.html 200`이 직접 URL 접근을 처리합니다. 다른 정적 서버에서도 동일하게 모든 애플리케이션 Route가 `index.html`로 fallback되어야 합니다.

---

이 프로젝트의 핵심은 파일 수를 늘리는 데 있지 않습니다. 화면 상태는 가장 가까운 곳에 두고, 여러 Route가 공유하는 상태만 Store로 올리며, 네트워크와 응답 변환을 UI에서 분리하고, URL이 필요한 화면은 Router로 표현했습니다. 강의에서 배운 각각의 문법을 실제 서비스에서 왜 그 위치에 써야 하는지 설명할 수 있도록 구성한 것이 최종 설계 의도입니다.
