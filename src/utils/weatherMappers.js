const WMO_WEATHER = new Map([
  [0, ['맑음', '☀︎']],
  [1, ['대체로 맑음', '◒']],
  [2, ['구름 조금', '◒']],
  [3, ['흐림', '☁︎']],
  [45, ['안개', '≋']],
  [48, ['서리 안개', '≋']],
  [51, ['약한 이슬비', '☂']],
  [53, ['이슬비', '☂']],
  [55, ['강한 이슬비', '☂']],
  [56, ['약한 어는 이슬비', '☂']],
  [57, ['강한 어는 이슬비', '☂']],
  [61, ['약한 비', '☂']],
  [63, ['비', '☂']],
  [65, ['강한 비', '☂']],
  [66, ['약한 어는 비', '☂']],
  [67, ['강한 어는 비', '☂']],
  [71, ['약한 눈', '❄']],
  [73, ['눈', '❄']],
  [75, ['강한 눈', '❄']],
  [77, ['싸락눈', '❄']],
  [80, ['약한 소나기', '☂']],
  [81, ['소나기', '☂']],
  [82, ['강한 소나기', '☂']],
  [85, ['약한 눈 소나기', '❄']],
  [86, ['강한 눈 소나기', '❄']],
  [95, ['뇌우', '⚡']],
  [96, ['약한 우박을 동반한 뇌우', '⚡']],
  [99, ['강한 우박을 동반한 뇌우', '⚡']],
])

const OPEN_WEATHER_AQI_LABELS = ['정보 없음', '좋음', '보통', '보통', '나쁨', '매우 나쁨']

function asNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function round(value, digits = 0) {
  const factor = 10 ** digits
  return Math.round(asNumber(value) * factor) / factor
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value))
}

function formatVisibility(meters, fallback = '정보 없음') {
  if (!Number.isFinite(Number(meters))) {
    return fallback
  }

  return `${round(Number(meters) / 1000, 1)} km`
}

function formatShiftedUnix(unixSeconds, timezoneOffsetSeconds, options) {
  if (!unixSeconds) {
    return ''
  }

  const shifted = new Date((unixSeconds + asNumber(timezoneOffsetSeconds)) * 1000)
  return new Intl.DateTimeFormat('ko-KR', { ...options, timeZone: 'UTC' }).format(shifted)
}

function createOpenWeatherIcon(conditionId, iconCode = '') {
  const id = asNumber(conditionId, 800)

  if (id < 300) return '⚡'
  if (id < 600) return '☂'
  if (id < 700) return '❄'
  if (id < 800) return '≋'
  if (id === 800) return String(iconCode).endsWith('n') ? '☾' : '☀︎'
  if (id < 803) return '◒'
  return '☁︎'
}

function normalizeOpenWeatherStatus(description, conditionId, fallback = '날씨 정보 없음') {
  const normalizedDescription = String(description ?? '').trim()

  // OpenWeather 한국어 번역의 `온흐림`은 overcast clouds를 직역한 표현입니다.
  if (asNumber(conditionId) === 804 || normalizedDescription === '온흐림') return '흐림'
  return normalizedDescription || fallback
}

function createSkyScore({ cloudCover = 0, humidity = 0, visibilityMeters = 20_000, rainChance = 0 }) {
  const visibilityKm = asNumber(visibilityMeters, 20_000) / 1000
  const humidityPenalty = Math.max(0, asNumber(humidity) - 45) * 0.2
  const visibilityBonus = clamp(visibilityKm - 10, -10, 15) * 0.7
  const score = 100
    - asNumber(cloudCover) * 0.58
    - humidityPenalty
    - asNumber(rainChance) * 0.18
    + visibilityBonus

  return Math.round(clamp(score, 0, 100))
}

function getWmoWeather(code, isDay = true) {
  const [status, icon] = WMO_WEATHER.get(asNumber(code)) ?? ['날씨 정보 없음', '◌']
  return {
    status,
    icon: code === 0 && !isDay ? '☾' : icon,
  }
}

function createDailySummary(hourlyItems) {
  const days = new Map()

  hourlyItems.forEach((item) => {
    const existing = days.get(item.dateKey) ?? {
      date: item.dateKey,
      dateLabel: item.dateLabel,
      minTemp: item.temp,
      maxTemp: item.temp,
      rainProbability: item.rainProbability,
      representative: item,
      representativeDistance: Math.abs(item.hour - 12),
    }

    existing.minTemp = Math.min(existing.minTemp, item.temp)
    existing.maxTemp = Math.max(existing.maxTemp, item.temp)
    existing.rainProbability = Math.max(existing.rainProbability, item.rainProbability)

    const distanceFromNoon = Math.abs(item.hour - 12)
    if (distanceFromNoon < existing.representativeDistance) {
      existing.representative = item
      existing.representativeDistance = distanceFromNoon
    }

    days.set(item.dateKey, existing)
  })

  return [...days.values()].slice(0, 5).map((day) => ({
    date: day.date,
    dateLabel: day.dateLabel,
    minTemp: round(day.minTemp),
    maxTemp: round(day.maxTemp),
    rainProbability: round(day.rainProbability),
    status: day.representative.status,
    icon: day.representative.icon,
  }))
}

export function mapOpenWeatherCurrent(payload, city) {
  const condition = payload?.weather?.[0] ?? {}
  const rainMillimeters = asNumber(payload?.rain?.['1h'] ?? payload?.snow?.['1h'])
  const rainChance = rainMillimeters > 0 ? clamp(Math.round(rainMillimeters * 20), 10, 100) : 0
  const visibilityMeters = asNumber(payload?.visibility, 20_000)
  const cloudCover = asNumber(payload?.clouds?.all)
  const humidity = asNumber(payload?.main?.humidity, city?.humidity)

  return {
    temp: round(payload?.main?.temp, 1),
    feels: round(payload?.main?.feels_like, 1),
    status: normalizeOpenWeatherStatus(condition.description, condition.id, city?.status),
    icon: createOpenWeatherIcon(condition.id, condition.icon),
    humidity: round(humidity),
    rain: rainChance,
    visibility: formatVisibility(visibilityMeters, city?.visibility),
    windSpeed: round(payload?.wind?.speed, 1),
    clouds: round(cloudCover),
    pressure: round(payload?.main?.pressure),
    skyScore: createSkyScore({ cloudCover, humidity, visibilityMeters, rainChance }),
    observedAt: payload?.dt ? new Date(payload.dt * 1000).toISOString() : new Date().toISOString(),
  }
}

export function mapOpenWeatherForecast(payload) {
  const timezoneOffset = asNumber(payload?.city?.timezone)
  const hourly = (payload?.list ?? []).map((entry) => {
    const condition = entry.weather?.[0] ?? {}
    const shiftedDate = new Date((entry.dt + timezoneOffset) * 1000)

    return {
      timestamp: new Date(entry.dt * 1000).toISOString(),
      dateKey: shiftedDate.toISOString().slice(0, 10),
      dateLabel: formatShiftedUnix(entry.dt, timezoneOffset, { month: 'short', day: 'numeric', weekday: 'short' }),
      timeLabel: formatShiftedUnix(entry.dt, timezoneOffset, { hour: '2-digit', minute: '2-digit', hour12: false }),
      hour: shiftedDate.getUTCHours(),
      temp: round(entry.main?.temp, 1),
      feels: round(entry.main?.feels_like, 1),
      humidity: round(entry.main?.humidity),
      rainProbability: round(asNumber(entry.pop) * 100),
      status: normalizeOpenWeatherStatus(condition.description, condition.id),
      icon: createOpenWeatherIcon(condition.id, condition.icon),
      clouds: round(entry.clouds?.all),
      windSpeed: round(entry.wind?.speed, 1),
      visibility: formatVisibility(entry.visibility),
    }
  })

  return {
    hourly,
    daily: createDailySummary(hourly),
  }
}

export function mapOpenWeatherAirQuality(payload) {
  const current = payload?.list?.[0] ?? {}
  const index = clamp(Math.round(asNumber(current.main?.aqi)), 0, 5)

  return {
    index,
    standard: 'openweather',
    label: OPEN_WEATHER_AQI_LABELS[index],
    pm25: round(current.components?.pm2_5, 1),
    pm10: round(current.components?.pm10, 1),
    components: { ...current.components },
  }
}

export function normalizeOpenWeatherDetail(payload, city) {
  const current = mapOpenWeatherCurrent(payload.current, city)
  const forecast = mapOpenWeatherForecast(payload.forecast)
  const airQuality = mapOpenWeatherAirQuality(payload.airPollution)
  const timezoneOffset = asNumber(payload.current?.timezone)

  return {
    cityId: city.id,
    cityName: city.name,
    source: 'openweathermap',
    fetchedAt: new Date().toISOString(),
    isFallback: false,
    current: { ...current, dust: airQuality.label },
    hourly: forecast.hourly,
    daily: forecast.daily,
    airQuality,
    sun: {
      sunrise: formatShiftedUnix(payload.current?.sys?.sunrise, timezoneOffset, { hour: '2-digit', minute: '2-digit', hour12: false }),
      sunset: formatShiftedUnix(payload.current?.sys?.sunset, timezoneOffset, { hour: '2-digit', minute: '2-digit', hour12: false }),
    },
  }
}

export function mapOpenMeteoCurrent(payload, city) {
  const current = payload?.current ?? {}
  const weather = getWmoWeather(current.weather_code, current.is_day !== 0)
  const visibilityMeters = asNumber(current.visibility, 20_000)
  const cloudCover = asNumber(current.cloud_cover)
  const humidity = asNumber(current.relative_humidity_2m, city?.humidity)
  const rainChance = asNumber(current.rain ?? current.precipitation) > 0 ? 60 : 0

  return {
    temp: round(current.temperature_2m, 1),
    feels: round(current.apparent_temperature, 1),
    status: weather.status,
    icon: weather.icon,
    humidity: round(humidity),
    rain: rainChance,
    visibility: formatVisibility(visibilityMeters, city?.visibility),
    windSpeed: round(current.wind_speed_10m, 1),
    clouds: round(cloudCover),
    skyScore: createSkyScore({ cloudCover, humidity, visibilityMeters, rainChance }),
    observedAt: current.time ? new Date(current.time).toISOString() : new Date().toISOString(),
  }
}

function mapOpenMeteoHourly(payload) {
  const hourly = payload?.hourly ?? {}

  return (hourly.time ?? []).map((timestamp, index) => {
    const date = new Date(timestamp)
    const weather = getWmoWeather(hourly.weather_code?.[index], true)

    return {
      timestamp: date.toISOString(),
      dateKey: timestamp.slice(0, 10),
      dateLabel: new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric', weekday: 'short' }).format(date),
      timeLabel: timestamp.slice(11, 16),
      hour: date.getHours(),
      temp: round(hourly.temperature_2m?.[index], 1),
      feels: round(hourly.apparent_temperature?.[index], 1),
      humidity: round(hourly.relative_humidity_2m?.[index]),
      rainProbability: round(hourly.precipitation_probability?.[index]),
      status: weather.status,
      icon: weather.icon,
      clouds: round(hourly.cloud_cover?.[index]),
      windSpeed: round(hourly.wind_speed_10m?.[index], 1),
      visibility: formatVisibility(hourly.visibility?.[index]),
    }
  })
}

function mapOpenMeteoDaily(payload) {
  const daily = payload?.daily ?? {}

  return (daily.time ?? []).map((dateString, index) => {
    const date = new Date(`${dateString}T12:00:00`)
    const weather = getWmoWeather(daily.weather_code?.[index], true)

    return {
      date: dateString,
      dateLabel: new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric', weekday: 'short' }).format(date),
      minTemp: round(daily.temperature_2m_min?.[index]),
      maxTemp: round(daily.temperature_2m_max?.[index]),
      rainProbability: round(daily.precipitation_probability_max?.[index]),
      status: weather.status,
      icon: weather.icon,
      sunrise: daily.sunrise?.[index]?.slice(11, 16) ?? '',
      sunset: daily.sunset?.[index]?.slice(11, 16) ?? '',
    }
  })
}

function getEuropeanAqiLabel(index) {
  if (index <= 20) return '좋음'
  if (index <= 40) return '보통'
  if (index <= 60) return '보통'
  if (index <= 80) return '나쁨'
  return '매우 나쁨'
}

export function mapOpenMeteoAirQuality(payload) {
  if (!payload?.current) {
    return {
      index: null,
      standard: 'european',
      label: '정보 없음',
      pm25: null,
      pm10: null,
      components: {},
    }
  }

  const current = payload?.current ?? {}
  const index = round(current.european_aqi)

  return {
    index,
    standard: 'european',
    label: getEuropeanAqiLabel(index),
    pm25: round(current.pm2_5, 1),
    pm10: round(current.pm10, 1),
    components: {
      co: asNumber(current.carbon_monoxide),
      no2: asNumber(current.nitrogen_dioxide),
      o3: asNumber(current.ozone),
    },
  }
}

export function normalizeOpenMeteoDetail(payload, city, warning = '') {
  const current = mapOpenMeteoCurrent(payload.forecast, city)
  const hourly = mapOpenMeteoHourly(payload.forecast)
  const daily = mapOpenMeteoDaily(payload.forecast)
  const airQuality = mapOpenMeteoAirQuality(payload.airQuality)

  return {
    cityId: city.id,
    cityName: city.name,
    source: 'open-meteo',
    fetchedAt: new Date().toISOString(),
    isFallback: true,
    warning,
    current: { ...current, dust: airQuality.label },
    hourly,
    daily,
    airQuality,
    sun: {
      sunrise: daily[0]?.sunrise ?? '',
      sunset: daily[0]?.sunset ?? '',
    },
  }
}

export function createMockWeatherDetail(city, warning = '') {
  const current = {
    temp: city.temp,
    feels: city.feels,
    status: city.status,
    icon: city.icon,
    humidity: city.humidity,
    rain: city.rain,
    visibility: city.visibility,
    skyScore: city.skyScore,
    dust: city.dust,
    observedAt: new Date().toISOString(),
  }
  const daily = Array.from({ length: 5 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index)

    return {
      date: date.toISOString().slice(0, 10),
      dateLabel: new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric', weekday: 'short' }).format(date),
      minTemp: round(city.temp - 3 + (index % 2)),
      maxTemp: round(city.temp + 2 - (index % 2)),
      rainProbability: clamp(city.rain + index * 5, 0, 100),
      status: city.status,
      icon: city.icon,
    }
  })

  return {
    cityId: city.id,
    cityName: city.name,
    source: 'mock',
    fetchedAt: new Date().toISOString(),
    isFallback: true,
    warning,
    current,
    hourly: [],
    daily,
    airQuality: {
      index: null,
      standard: 'mock',
      label: city.dust,
      pm25: null,
      pm10: null,
      components: {},
    },
    sun: { sunrise: '', sunset: '' },
  }
}
