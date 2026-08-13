<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { Check, Close } from '@element-plus/icons-vue'
import PageTitle from '@/components/common/PageTitle.vue'
import SettingRow from '@/components/settings/SettingRow.vue'
import { useConfigStore } from '@/stores/configStore'
import { getZodiac, useUserSettingsStore, ZODIAC_PERIODS } from '@/stores/userSettingsStore'
import { useWeatherStore } from '@/stores/weatherStore'
import { matchesKoreanKeyword } from '@/utils/koreanSearch'

defineOptions({ name: 'SettingsView' })

const configStore = useConfigStore()
const settingsStore = useUserSettingsStore()
const weatherStore = useWeatherStore()

const draft = reactive({
  ...settingsStore.settingsSnapshot,
  unit: configStore.unit,
})
const fieldErrors = reactive({})
const savedMessage = ref('')
let messageTimer

const weatherList = computed(() => weatherStore.weatherList ?? [])
const cityIds = computed(() => weatherList.value.map((city) => city.id))
const draftZodiac = computed(() => getZodiac(draft.birthday))
const draftZodiacPeriod = computed(() => ZODIAC_PERIODS[draftZodiac.value.name])
const birthTimeUnknown = ref(!draft.birthTime)
const birthPlaceEnabled = ref(Boolean(draft.birthPlace))
const birthPlaceQuery = ref('')
const filteredBirthPlaces = computed(() => {
  const keyword = birthPlaceQuery.value.trim()
  if (!keyword) return weatherList.value

  return weatherList.value.filter((city) => (
    matchesKoreanKeyword(
      [city.name, city.area, city.province, `${city.name} ${city.area} ${city.province}`],
      keyword,
    )
  ))
})

watch(cityIds, (ids) => {
  if (ids.length === 0) return

  settingsStore.ensureValidDefaultCity(ids)
  if (!ids.includes(draft.defaultCityId)) draft.defaultCityId = settingsStore.defaultCityId
}, { immediate: true })

function clearErrors() {
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
}

function showSavedMessage(message) {
  savedMessage.value = message
  window.clearTimeout(messageTimer)
  messageTimer = window.setTimeout(() => {
    savedMessage.value = ''
  }, 2800)
}

function saveSettings() {
  clearErrors()
  if (birthTimeUnknown.value) draft.birthTime = ''
  if (!birthPlaceEnabled.value) draft.birthPlace = ''
  const result = settingsStore.saveSettings(draft, cityIds.value)

  if (!result.valid) {
    Object.assign(fieldErrors, result.errors)
    savedMessage.value = ''
    return
  }

  configStore.setUnit(draft.unit)
  weatherStore.selectCity(result.settings.defaultCityId)
  Object.assign(draft, result.settings, { unit: configStore.unit })
  birthTimeUnknown.value = !result.settings.birthTime
  birthPlaceEnabled.value = Boolean(result.settings.birthPlace)
  birthPlaceQuery.value = ''
  showSavedMessage('출생 정보와 표시 설정을 저장했어요.')
}

function setBirthTimeUnknown(isUnknown) {
  birthTimeUnknown.value = isUnknown
  draft.birthTime = isUnknown ? '' : (draft.birthTime || '12:00')
  delete fieldErrors.birthTime
}

function setBirthPlaceEnabled(isEnabled) {
  birthPlaceEnabled.value = isEnabled
  birthPlaceQuery.value = ''
  if (!isEnabled) draft.birthPlace = ''
}

function filterBirthPlaces(query) {
  birthPlaceQuery.value = query
}

function resetSettings() {
  clearErrors()
  const result = settingsStore.resetSettings(cityIds.value)
  if (!result.valid) return

  configStore.setUnit('celsius')
  weatherStore.selectCity(result.settings.defaultCityId)
  Object.assign(draft, result.settings, { unit: configStore.unit })
  birthTimeUnknown.value = !result.settings.birthTime
  birthPlaceEnabled.value = Boolean(result.settings.birthPlace)
  birthPlaceQuery.value = ''
  showSavedMessage('기본 설정으로 되돌렸어요.')
}

onBeforeUnmount(() => window.clearTimeout(messageTimer))
</script>

<template>
  <section class="page content-page settings-page">
    <PageTitle
      eyebrow="PERSONALIZE STELLA"
      :title="'당신의 하늘을\n설정해 주세요'"
      description="입력 중인 값은 임시 초안으로 유지되고, 저장 버튼을 누를 때만 Store와 브라우저에 반영됩니다."
    />

    <form class="settings-panel glass-card" novalidate @submit.prevent="saveSettings">
      <SettingRow number="01" title="기본 관측 위치" description="날씨와 별 관측 정보를 표시할 지역이에요.">
        <div class="wide-control">
          <el-select
            v-model="draft.defaultCityId"
            class="stella-select"
            filterable
            placeholder="관측 위치 선택"
            :aria-invalid="Boolean(fieldErrors.defaultCityId)"
          >
            <el-option
              v-for="city in weatherList"
              :key="city.id"
              :label="`${city.name} · ${city.area} · ${city.province}`"
              :value="city.id"
            />
          </el-select>
          <p v-if="fieldErrors.defaultCityId" class="field-error">{{ fieldErrors.defaultCityId }}</p>
        </div>
      </SettingRow>

      <SettingRow number="02" title="생년월일" description="별자리와 오늘의 운세를 계산하는 데 사용해요.">
        <div class="wide-control">
          <el-date-picker
            v-model="draft.birthday"
            class="stella-date-input"
            type="date"
            format="YYYY. MM. DD."
            value-format="YYYY-MM-DD"
            placeholder="생년월일 선택"
            popper-class="stella-picker-popper"
            :clearable="false"
            :editable="false"
            :aria-invalid="Boolean(fieldErrors.birthday)"
          />
          <p v-if="fieldErrors.birthday" class="field-error">{{ fieldErrors.birthday }}</p>
        </div>
      </SettingRow>

      <SettingRow number="03" title="태어난 시각" description="정확한 시간을 모르면 오른쪽 스위치를 켜 주세요.">
        <div class="time-control">
          <el-time-picker
            v-model="draft.birthTime"
            class="stella-time-input"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="태어난 시각 선택"
            popper-class="stella-picker-popper"
            :clearable="false"
            :editable="false"
            :disabled="birthTimeUnknown"
            :aria-invalid="Boolean(fieldErrors.birthTime)"
          />
          <el-switch
            v-model="birthTimeUnknown"
            class="icon-switch"
            size="large"
            inline-prompt
            :active-icon="Check"
            :inactive-icon="Close"
            aria-label="태어난 시간 모름"
            @change="setBirthTimeUnknown"
          />
          <p v-if="fieldErrors.birthTime" class="field-error">{{ fieldErrors.birthTime }}</p>
        </div>
      </SettingRow>

      <SettingRow number="04" title="태어난 지역 · 선택" description="선택 사항이에요. 사용하면 목록에서 도시를 검색해 출생지로 저장할 수 있어요.">
        <div class="birth-place-control">
          <el-select
            v-if="birthPlaceEnabled"
            v-model="draft.birthPlace"
            class="stella-select birth-place-select"
            filterable
            clearable
            placeholder="태어난 도시 검색"
            no-match-text="일치하는 도시가 없어요"
            no-data-text="도시 정보가 없어요"
            :filter-method="filterBirthPlaces"
            @visible-change="birthPlaceQuery = ''"
          >
            <el-option
              v-for="city in filteredBirthPlaces"
              :key="`birth-place-${city.id}`"
              :label="`${city.name} · ${city.area} · ${city.province}`"
              :value="`${city.name} ${city.area}`"
            />
          </el-select>
          <span v-else class="optional-placeholder">출생 지역을 사용하지 않아요</span>
          <el-switch
            v-model="birthPlaceEnabled"
            class="icon-switch"
            size="large"
            inline-prompt
            :active-icon="Check"
            :inactive-icon="Close"
            aria-label="태어난 지역 사용 여부"
            @change="setBirthPlaceEnabled"
          />
        </div>
      </SettingRow>

      <SettingRow number="05" title="밤하늘 알림" description="관측하기 좋은 시간과 특별한 천문 현상을 알려드려요.">
        <el-switch
          v-model="draft.notifications"
          class="icon-switch"
          size="large"
          inline-prompt
          :active-icon="Check"
          :inactive-icon="Close"
          aria-label="밤하늘 알림 설정"
        />
      </SettingRow>

      <SettingRow number="06" title="온도 단위" description="모든 날씨 화면에 표시할 섭씨 또는 화씨 단위를 선택해요.">
        <div class="unit-toggle-control">
          <span>{{ draft.unit === 'celsius' ? '섭씨' : '화씨' }}</span>
          <el-switch
            v-model="draft.unit"
            class="unit-switch"
            size="large"
            inline-prompt
            active-text="°C"
            inactive-text="°F"
            active-value="celsius"
            inactive-value="fahrenheit"
            aria-label="온도 단위 선택"
          />
        </div>
      </SettingRow>

      <div class="settings-footer" aria-live="polite">
        <p v-if="savedMessage" class="saved-message">✦ {{ savedMessage }}</p>
        <span v-else class="zodiac-preview">
          입력한 생일의 별자리
          <b>{{ draftZodiac.symbol }} {{ draftZodiac.name }}</b>
          <small>{{ draftZodiacPeriod }}</small>
        </span>
        <div class="settings-actions">
          <button class="secondary-button" type="button" @click="resetSettings">기본값</button>
          <button class="primary-button" type="submit">설정 저장하기 <span>→</span></button>
        </div>
      </div>
    </form>
  </section>
</template>

<style scoped>
.settings-panel { margin-top: 50px; padding: 8px 36px; overflow: hidden; }
.wide-control,.stella-select,.stella-date-input,.stella-time-input { width: 100% !important; }
.time-control { display: grid; grid-template-columns: minmax(0,1fr) 68px; gap: 16px; align-items: center; width: 100%; }
.time-control .field-error { grid-column: 1 / -1; }
.birth-place-control { display: grid; grid-template-columns: minmax(0,1fr) 68px; gap: 16px; align-items: center; width: 100%; }
.birth-place-select { min-width: 0; }
.optional-placeholder { display: flex; min-height: 50px; align-items: center; padding: 0 16px; border: 1px dashed rgba(206,195,255,.14); border-radius: 14px; color: rgba(230,226,244,.42); background: rgba(7,9,24,.28); font-size: 12px; }
.field-error { margin-top: 7px; color: #ffaaa9; font-size: 11px; }
[aria-invalid='true'] { border-color: rgba(255, 130, 130, .75) !important; }
:deep(.el-input__wrapper),:deep(.el-select__wrapper) { min-height: 50px; padding: 0 16px; border-radius: 14px; background: linear-gradient(135deg,rgba(17,20,43,.86),rgba(8,10,27,.74)); box-shadow: inset 0 0 0 1px rgba(206,195,255,.16),0 10px 28px rgba(0,0,0,.12); transition: box-shadow .2s ease,background .2s ease; }
:deep(.el-input__wrapper:hover),:deep(.el-select__wrapper:hover) { box-shadow: inset 0 0 0 1px rgba(183,165,247,.45); }
:deep(.el-input__wrapper.is-focus),:deep(.el-select__wrapper.is-focused) { background: rgba(13,15,35,.78); box-shadow: inset 0 0 0 1px rgba(183,165,247,.72),0 0 0 3px rgba(147,126,224,.1); }
:deep(.el-input__inner),:deep(.el-select__selected-item) { color: #f3efff; font: inherit; font-size: 14px; letter-spacing: .01em; }
:deep(.el-input__inner::placeholder),:deep(.el-select__placeholder) { color: rgba(230,226,244,.38); }
:deep(.el-input__prefix),:deep(.el-input__suffix),:deep(.el-select__caret) { color: #b8aae9; }
:deep(.el-switch) { --el-switch-on-color: #8877dc; --el-switch-off-color: rgba(255,255,255,.14); }
:deep(.icon-switch) { width: 68px; height: 42px; }
:deep(.icon-switch .el-switch__core) { min-width: 68px; height: 34px; border-color: rgba(255,255,255,.2); border-radius: 999px; box-shadow: inset 0 1px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.16); }
:deep(.icon-switch .el-switch__action) { left: 2px; width: 28px; height: 28px; box-shadow: 0 2px 8px rgba(0,0,0,.28); }
:deep(.icon-switch.is-checked .el-switch__action) { left: calc(100% - 30px); }
:deep(.icon-switch .el-switch__inner) { height: 30px; padding: 0 8px 0 34px; color: white; }
:deep(.icon-switch.is-checked .el-switch__inner) { padding: 0 34px 0 8px; }
:deep(.icon-switch .el-switch__inner .el-icon) { width: 16px; height: 16px; font-size: 16px; }
:deep(input:disabled) { opacity: .4; cursor: not-allowed; }
.unit-toggle-control { display: flex; gap: 14px; align-items: center; justify-content: flex-end; width: 100%; }
.unit-toggle-control > span { min-width: 28px; color: rgba(238,236,250,.72); font-size: 13px; text-align: right; }
:deep(.unit-switch) { width: 82px; height: 42px; --el-switch-on-color: #8877dc; --el-switch-off-color: rgba(255,255,255,.14); }
:deep(.unit-switch .el-switch__core) { min-width: 82px; height: 34px; border-color: rgba(255,255,255,.2); border-radius: 999px; box-shadow: inset 0 1px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.16); }
:deep(.unit-switch .el-switch__action) { left: 2px; width: 28px; height: 28px; box-shadow: 0 2px 8px rgba(0,0,0,.28); }
:deep(.unit-switch.is-checked .el-switch__action) { left: calc(100% - 30px); }
:deep(.unit-switch .el-switch__inner) { height: 30px; padding: 0 9px 0 36px; }
:deep(.unit-switch.is-checked .el-switch__inner) { padding: 0 36px 0 9px; }
:deep(.unit-switch .el-switch__inner-wrapper) { color: white; font-size: 12px; font-weight: 700; }
.settings-footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 25px 0 18px; }
.settings-footer .saved-message { color: #a9ebcc; font-size: 12px; }
.settings-footer > span { color: rgba(238,236,250,.76); font-size: 12px; }
.zodiac-preview { display: flex; flex-wrap: wrap; gap: 5px 8px; align-items: center; }
.zodiac-preview b { color: #e2d9ff; font-size: 13px; }
.zodiac-preview small { padding: 3px 8px; border: 1px solid rgba(185,170,244,.18); border-radius: 999px; color: rgba(226,217,255,.68); background: rgba(139,124,246,.08); font-size: 10px; }
.settings-actions { display: flex; gap: 10px; margin-left: auto; }
.primary-button, .secondary-button { padding: 14px 20px; border-radius: 999px; font: inherit; font-size: 12px; cursor: pointer; }
.primary-button { display: flex; gap: 14px; align-items: center; border: 0; color: #111326; background: #ddd5ff; font-weight: 700; }
.secondary-button { border: 1px solid rgba(255,255,255,.18); color: rgba(238,236,250,.76); background: transparent; }
@media (max-width: 800px) {
  .settings-panel { padding: 5px 20px; }
  .time-control { grid-template-columns: minmax(0,1fr) 68px; }
  .birth-place-control { grid-template-columns: minmax(0,1fr) 68px; }
  .settings-footer { align-items: stretch; flex-direction: column; gap: 18px; }
  .settings-actions { margin-left: 0; }
  .settings-actions button { justify-content: center; flex: 1; }
}
@media (max-width: 430px) {
  .settings-panel { padding-right: 16px; padding-left: 16px; }
  .time-control { grid-template-columns: 1fr; }
  .time-control .icon-switch { justify-self: start; }
  .birth-place-control { grid-template-columns: 1fr; }
  .birth-place-control .icon-switch { grid-row: 1; justify-self: start; }
}
</style>
