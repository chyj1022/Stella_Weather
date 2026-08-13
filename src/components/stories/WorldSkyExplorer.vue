<script setup>
import { useStellaExperience } from '@/composables/stellaExperienceContext'
import { useWorldSkyExplorer } from '@/composables/useWorldSkyExplorer'

const experience = useStellaExperience()
const {
  weatherStore,
  astronomyStore,
  configStore,
  openDetail,
  moonInfo,
  openWeatherDetail,
} = experience

const {
  WORLD_MAP_WIDTH,
  WORLD_MAP_HEIGHT,
  mapSearchQuery,
  mapSearchFocused,
  mapSearchFeedback,
  mapSearchResults,
  selectMapSearchResult,
  selectedCountryId,
  hoveredCountryId,
  hoveredMapCityId,
  getCountryLabel,
  resetWorldMap,
  globeZoom,
  globeDragging,
  zoomGlobeBy,
  startGlobeDrag,
  moveGlobe,
  endGlobeDrag,
  handleGlobeWheel,
  globeSpherePath,
  globeGraticulePath,
  globeCountries,
  selectWorldCountry,
  globeBodyMarkers,
  worldMapCities,
  worldCityLoadingCountryId,
  selectWorldMapCity,
  selectedMapCity,
  worldCityLoading,
  mapPreviewCity,
  selectedCountryMetadata,
  selectedObservatory,
  observatoryProgramTypes,
  majorCountryShortcuts,
  selectMajorCountry,
} = useWorldSkyExplorer(experience)
</script>

<template>
<section class="map-explorer glass-card">
          <div class="map-explorer-heading">
            <div class="map-heading-copy">
              <small>WORLD CELESTIAL MAP</small>
              <h2>세계를 돌며 지금 하늘을 확인하세요</h2>
            </div>
            <div class="world-map-search">
              <span class="map-search-icon" aria-hidden="true"></span>
              <input
                v-model="mapSearchQuery"
                type="search"
                placeholder="국가 또는 도시를 검색하세요"
                aria-label="세계 지도 국가 또는 도시 검색"
                @focus="mapSearchFocused = true; $event.target.select()"
                @blur="mapSearchFocused = false"
                @keydown.esc="mapSearchFocused = false"
              />
              <span class="map-search-type">WORLD SEARCH</span>
              <span class="sr-only" role="status" aria-live="polite">{{ mapSearchFeedback }}</span>
              <div v-if="mapSearchFocused && mapSearchQuery.trim()" class="world-map-search-results">
                <button
                  v-for="result in mapSearchResults"
                  :key="result.id"
                  type="button"
                  @mousedown.prevent
                  @click="selectMapSearchResult(result)"
                >
                  <span>{{ result.type === 'country' ? '◎' : '⌖' }}</span>
                  <b>{{ result.label }}</b>
                  <small>{{ result.subLabel }}</small>
                  <i>↗</i>
                </button>
                <p v-if="!mapSearchResults.length">일치하는 국가나 도시가 없어요.</p>
              </div>
            </div>
            <span class="map-updated">{{ astronomyStore.visiblePlanet.timeLabel }} 기준 · 1분마다 갱신</span>
          </div>
          <div class="map-explorer-grid">
            <div class="world-map-stage" @mouseleave="hoveredCountryId = null; hoveredMapCityId = null">
              <div class="world-map-toolbar">
                <span>{{ selectedCountryId ? getCountryLabel(selectedCountryId) : (hoveredCountryId ? getCountryLabel(hoveredCountryId) : '드래그해서 국가를 찾아보세요') }}</span>
                <button v-if="selectedCountryId" type="button" @click="resetWorldMap">← 지구본으로 돌아가기</button>
              </div>
              <div v-if="!selectedCountryId" class="world-map-zoom-controls" aria-label="지구본 확대 및 축소">
                <button type="button" aria-label="확대" @click="zoomGlobeBy(1)">＋</button>
                <span>{{ Math.round(globeZoom * 100) }}%</span>
                <button type="button" aria-label="축소" @click="zoomGlobeBy(-1)">−</button>
              </div>
              <svg
                class="world-map"
                :class="{ dragging: globeDragging, locked: selectedCountryId }"
                :viewBox="`0 0 ${WORLD_MAP_WIDTH} ${WORLD_MAP_HEIGHT}`"
                aria-label="드래그해서 회전하고 국가를 선택하는 천체 정보 지구본"
                @pointerdown="startGlobeDrag"
                @pointermove="moveGlobe"
                @pointerup="endGlobeDrag"
                @pointercancel="endGlobeDrag"
                @pointerleave="endGlobeDrag"
                @wheel.prevent="handleGlobeWheel"
              >
                <defs>
                  <linearGradient id="world-land-fill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#b9a9ff" stop-opacity=".2" />
                    <stop offset="1" stop-color="#5f8fc1" stop-opacity=".07" />
                  </linearGradient>
                  <radialGradient id="world-ocean-fill" cx="38%" cy="30%" r="72%">
                    <stop offset="0" stop-color="#394471" stop-opacity=".45" />
                    <stop offset=".62" stop-color="#151a3c" stop-opacity=".62" />
                    <stop offset="1" stop-color="#080b21" stop-opacity=".94" />
                  </radialGradient>
                </defs>
                <path class="world-globe-ocean" :d="globeSpherePath" />
                <path class="world-globe-graticule" :d="globeGraticulePath" />
                <path
                  v-for="country in globeCountries"
                  :key="country.id"
                  class="world-country"
                  :class="{ selected: country.id === selectedCountryId, locked: selectedCountryId }"
                  :d="country.path"
                  role="button"
                  tabindex="0"
                  :aria-label="`${getCountryLabel(country.id)} 확대`"
                  @mouseenter="hoveredCountryId = country.id"
                  @focus="hoveredCountryId = country.id"
                  @blur="hoveredCountryId = null"
                  @click="selectWorldCountry(country)"
                  @keydown.enter="selectWorldCountry(country)"
                >
                </path>
                <g
                  v-for="marker in globeBodyMarkers"
                  v-show="marker.visible"
                  :key="`globe-body-${marker.id}`"
                  class="globe-body-marker"
                  :class="marker.id"
                  :transform="`translate(${marker.mapX} ${marker.mapY})`"
                  aria-hidden="true"
                >
                  <circle r="12" />
                  <text class="globe-body-symbol" text-anchor="middle" y="4">{{ marker.symbol }}</text>
                  <text class="globe-body-label" x="16" y="4">{{ marker.label }}</text>
                </g>
                <g
                  v-for="city in worldMapCities"
                  :key="`world-city-${city.id}`"
                  class="world-city-marker"
                  :class="{ selected: city.id === weatherStore.selectedCityId, capital: city.isCapital, loading: worldCityLoadingCountryId === city.countryId }"
                  :transform="`translate(${city.mapX} ${city.mapY})`"
                  role="button"
                  tabindex="0"
                  :aria-label="`${city.name} 천체 정보 보기`"
                  @mouseenter="hoveredMapCityId = city.id"
                  @focus="hoveredMapCityId = city.id"
                  @blur="hoveredMapCityId = null"
                  @pointerdown.stop
                  @click.stop="selectWorldMapCity(city)"
                  @keydown.enter.stop="selectWorldMapCity(city)"
                >
                  <circle class="world-city-hit" r="15" />
                  <circle class="world-city-ring" r="8" />
                  <circle class="world-city-shell" r="5.5" />
                  <circle class="world-city-dot" r="2.1" />
                  <g class="world-city-label">
                    <rect
                      :x="-Math.max(42, city.name.length * 8 + 22) / 2"
                      y="-32"
                      :width="Math.max(42, city.name.length * 8 + 22)"
                      height="19"
                      rx="9.5"
                    />
                    <text text-anchor="middle" y="-19" font-size="9">{{ city.name }}<tspan v-if="city.isCapital"> · 수도</tspan></text>
                  </g>
                </g>
              </svg>
              <div class="globe-body-legend"><span>☀ 태양</span><span>◐ 달</span></div>
              <p v-if="!selectedCountryId" class="globe-drag-hint">↔ 드래그해서 지구본을 돌려보세요</p>
            </div>

            <aside class="map-sky-card">
              <Transition name="map-info" mode="out-in">
                <div :key="selectedMapCity ? `${selectedMapCity.id}-${selectedMapCity.status}` : `${selectedCountryId}-${worldCityLoading}`" class="map-info-content">
                  <div v-if="selectedCountryId" class="map-location-row">
                <div>
                  <small>{{ selectedMapCity ? 'SELECTED LOCATION' : 'COUNTRY FOCUS' }}</small>
                  <h2>{{ mapPreviewCity?.name ?? getCountryLabel(selectedCountryId) }}</h2>
                  <p v-if="selectedMapCity">{{ weatherStore.selectedCity.area }} · {{ weatherStore.selectedCity.status }} · {{ configStore.formatTemperature(weatherStore.selectedCity.temp) }}</p>
                  <p v-else>{{ getCountryLabel(selectedCountryId) }} · 주변 국가와 함께 확대 보기</p>
                </div>
                <span>{{ selectedMapCity ? weatherStore.selectedCity.skyScore : (selectedCountryMetadata?.flag ?? '✦') }}</span>
              </div>
              <template v-if="selectedMapCity">
                <section class="observatory-brief" :class="{ pending: selectedObservatory.pending }">
                  <div class="observatory-meta">
                    <small>NEARBY OBSERVATORY</small>
                    <span>VISITOR GUIDE</span>
                  </div>
                  <div class="observatory-content">
                    <div class="observatory-place">
                      <span class="observatory-orbit" aria-hidden="true"><i></i></span>
                      <div>
                        <strong>{{ selectedObservatory.name }}</strong>
                        <p>{{ selectedObservatory.address }}</p>
                      </div>
                    </div>
                    <div class="observatory-programs" aria-label="천문대 프로그램 운영 여부">
                      <span
                        v-for="program in observatoryProgramTypes"
                        :key="program.id"
                        :class="{ available: selectedObservatory.programs[program.id] }"
                        :title="`${program.label} ${selectedObservatory.programs[program.id] ? '운영' : '정보 없음'}`"
                      >
                        <b>{{ selectedObservatory.programs[program.id] ? program.symbol : '—' }}</b>
                        <small>{{ program.label }}</small>
                      </span>
                    </div>
                  </div>
                </section>
                <div class="map-celestial-cards">
                  <button class="map-celestial-card planet-focus-card" type="button" @click="openDetail('planet')">
                    <div class="planet-visual map-planet" :class="astronomyStore.planetVisualClass" aria-hidden="true"><span></span></div>
                    <div><small>가장 높은 행성</small><strong>{{ astronomyStore.visiblePlanet.name }}</strong><p>{{ astronomyStore.visiblePlanet.positionLabel }}</p><em>자세히 보기 ↗</em></div>
                  </button>
                  <button class="map-celestial-card constellation-focus-card" type="button" @click="openDetail('constellation')">
                    <div class="map-constellation-art" aria-hidden="true">
                      <svg viewBox="0 0 100 75">
                        <polyline :points="astronomyStore.featuredConstellation.map((point) => point.join(',')).join(' ')" />
                        <g v-for="(point, index) in astronomyStore.featuredConstellation" :key="`map-featured-${index}`">
                          <circle class="featured-star-halo" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 5 : 3.5" />
                          <circle class="featured-star-core" :cx="point[0]" :cy="point[1]" :r="index % 3 === 0 ? 1.8 : 1.15" />
                        </g>
                      </svg>
                    </div>
                    <div><small>지금 보이는 별자리</small><strong>{{ weatherStore.selectedCity.constellation }}</strong><p>{{ weatherStore.selectedCity.tip }}</p><em>전설과 관측법 보기 ↗</em></div>
                  </button>
                </div>
                <dl class="map-weather-summary">
                  <div><dt>습도</dt><dd>{{ weatherStore.selectedCity.humidity }}%</dd></div>
                  <div><dt>강수</dt><dd>{{ weatherStore.selectedCity.rain }}%</dd></div>
                  <div><dt>미세먼지</dt><dd>{{ weatherStore.selectedCity.dust }}</dd></div>
                  <div><dt>가시거리</dt><dd>{{ weatherStore.selectedCity.visibility }}</dd></div>
                </dl>
                <dl class="map-celestial-facts">
                  <div><dt>관측 지수</dt><dd>{{ weatherStore.selectedCity.skyScore }} / 100</dd></div>
                  <div><dt>밤의 길이</dt><dd>{{ weatherStore.sunInfo.night }}</dd></div>
                  <div><dt>달 밝기</dt><dd>{{ moonInfo.illumination }}%</dd></div>
                </dl>
                <p class="map-tip">✦ {{ weatherStore.selectedCity.tip }}</p>
                <button class="map-weather-button" type="button" @click="openWeatherDetail(weatherStore.selectedCity)">실시간 기상 상세보기 <span>↗</span></button>
              </template>
              <div v-else-if="selectedCountryId" class="map-preview-guide">
                <span>⌖</span>
                <p v-if="worldCityLoading"><b>{{ mapPreviewCity?.name ?? '수도' }}</b>의 위치를 찾았어요.<br />실시간 날씨와 현재 하늘의 행성을 연결하고 있어요.</p>
                <p v-else><b>{{ mapPreviewCity?.name ?? '수도' }}</b>의 날씨와 천체 정보를 확인할 수 있어요.</p>
                <button v-if="mapPreviewCity && !worldCityLoading" type="button" @click="selectWorldMapCity(mapPreviewCity)">수도 정보 다시 연결</button>
              </div>
                  <div v-else class="world-guide">
                    <div class="world-guide-heading">
                      <div><small>QUICK COUNTRY SELECT</small><h3>어느 나라의 밤하늘을 볼까요?</h3></div>
                      <span>지구본을 돌리거나 바로 선택하세요</span>
                    </div>
                    <div class="country-quick-grid">
                      <button
                        v-for="country in majorCountryShortcuts"
                        :key="country.id"
                        type="button"
                        :aria-label="`${country.name} 천체 정보 보기`"
                        @click="selectMajorCountry(country.id)"
                      >
                        <span>{{ country.code }}</span>
                        <div><strong>{{ country.name }}</strong><small>{{ country.capital }} · {{ country.region }}</small></div>
                        <i>↗</i>
                      </button>
                    </div>
                    <p class="world-guide-note"><span>✦</span>목록에 없는 국가는 위 검색창이나 지구본에서 선택할 수 있어요.</p>
                  </div>
                </div>
              </Transition>
            </aside>
          </div>
        </section>
</template>
