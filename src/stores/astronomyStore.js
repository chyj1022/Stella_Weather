import { defineStore } from 'pinia'
import { Body, EclipticLongitude, Equator, Horizon, Observer } from 'astronomy-engine'
import nasaAndromedaImage from '@/assets/nasa-andromeda-galaxy.jpg'
import nasaCarinaImage from '@/assets/nasa-carina-nebula.png'
import nasaLargeMagellanicCloudImage from '@/assets/nasa-large-magellanic-cloud.jpg'
import nasaM13Image from '@/assets/nasa-m13-cluster.webp'
import nasaOmegaCentauriImage from '@/assets/nasa-omega-centauri.jpg'
import nasaPillarsImage from '@/assets/nasa-pillars-of-creation.png'
import { useWeatherStore } from '@/stores/weatherStore'

let clockTimer

const constellationCatalogSeed = {
  오리온자리: [[12, 13], [35, 28], [53, 27], [73, 12], [53, 27], [43, 43], [35, 28], [43, 43], [38, 61], [43, 43], [58, 62]],
  황소자리: [[10, 52], [30, 40], [48, 42], [67, 23], [48, 42], [72, 56], [48, 42], [36, 18]],
  쌍둥이자리: [[20, 12], [30, 28], [38, 47], [32, 65], [62, 14], [52, 30], [48, 50], [58, 67], [30, 28], [52, 30]],
  사자자리: [[12, 50], [30, 34], [45, 20], [57, 31], [45, 45], [30, 34], [45, 45], [68, 52], [85, 44]],
  처녀자리: [[10, 18], [30, 30], [48, 45], [70, 37], [88, 50], [48, 45], [42, 65]],
  목동자리: [[43, 8], [25, 30], [34, 55], [55, 67], [74, 42], [43, 8], [55, 67]],
  거문고자리: [[22, 10], [37, 35], [61, 31], [70, 55], [42, 62], [37, 35]],
  백조자리: [[50, 7], [49, 64], [49, 32], [15, 42], [49, 32], [84, 41]],
  독수리자리: [[12, 40], [33, 34], [50, 18], [63, 35], [86, 45], [50, 18], [50, 62]],
  전갈자리: [[9, 18], [20, 27], [34, 26], [46, 38], [52, 52], [65, 64], [80, 60], [90, 48], [83, 36]],
  페가수스자리: [[18, 18], [72, 15], [78, 62], [22, 65], [18, 18], [8, 42]],
  안드로메다자리: [[10, 55], [34, 40], [58, 27], [85, 14], [58, 27], [68, 55]],
  물병자리: [[10, 22], [28, 34], [44, 25], [60, 42], [83, 35], [60, 42], [70, 65], [44, 25], [37, 57]],
}

const planetDefinitions = [
  { name: '수성', body: Body.Mercury, visualClass: 'planet-mercury', note: '태양 가까이 빠르게 움직이는 수성은 지평선이 열린 곳에서 짧게 관측할 수 있어요.' },
  { name: '금성', body: Body.Venus, visualClass: 'planet-venus', note: '두꺼운 구름에 반사된 햇빛 때문에 밤하늘에서 가장 밝게 보이는 행성이에요.' },
  { name: '화성', body: Body.Mars, visualClass: 'planet-mars', note: '산화철이 많은 지표 때문에 다른 별과 구분되는 붉은빛을 띠어요.' },
  { name: '목성', body: Body.Jupiter, visualClass: 'planet-jupiter', note: '밝은 목성 주변에서는 쌍안경으로도 갈릴레이 위성의 작은 빛점을 찾아볼 수 있어요.' },
  { name: '토성', body: Body.Saturn, visualClass: 'planet-saturn', note: '망원경으로 바라보면 얼음과 암석으로 이루어진 넓은 고리가 또렷하게 드러나요.' },
]

const solarSystemSunSeed = {
  id: 'sun', name: '태양', english: 'SUN', order: '00', diameter: '1,392,700 km', day: '약 27 지구일', year: '약 2억 3천만 년',
  visualClass: 'solar-sun-detail',
  composition: '수소 약 73%·헬륨 약 25%로 이루어진 G형 주계열성',
  formation: '약 46억 년 전 거대한 분자 구름이 중력으로 수축하면서 중심부에 태양이 태어났어요.',
  origin: '우리말 태양은 하늘의 큰 빛이라는 뜻이며, 영어 Sun은 고대 게르만어 계열에서 유래했어요.',
  satellites: 'Parker Solar Probe · Solar Orbiter · SOHO · SDO',
  smallBodies: '태양의 중력은 행성·왜행성·소행성·혜성을 포함한 태양계 전체를 붙잡고 있어요.',
  source: 'https://science.nasa.gov/sun/facts/',
}

const solarSystemPlanetsSeed = [
  {
    id: 'mercury', body: Body.Mercury, name: '수성', english: 'MERCURY', order: '01', diameter: '4,879 km', day: '59 지구일', year: '88 지구일',
    visualClass: 'solar-mercury', orbitWidth: 22, orbitHeight: 16, duration: 0.723,
    composition: '큰 철 핵과 얇은 암석 맨틀·지각',
    formation: '약 45억 년 전 태양 가까운 고온 영역의 암석과 금속이 뭉쳐 만들어졌어요.',
    origin: '빠르게 하늘을 움직이는 모습 때문에 로마의 전령 신 메르쿠리우스 이름을 얻었어요.',
    satellites: '자연위성 없음 · Mariner 10 · MESSENGER',
    smallBodies: '태양 가까이 스치는 소행성과 혜성의 궤도를 이해하는 기준점이 돼요.',
    source: 'https://science.nasa.gov/mercury/facts/',
  },
  {
    id: 'venus', body: Body.Venus, name: '금성', english: 'VENUS', order: '02', diameter: '12,104 km', day: '243 지구일', year: '225 지구일',
    visualClass: 'solar-venus', orbitWidth: 34, orbitHeight: 24, duration: 1.848,
    composition: '철 핵·암석 지표·두꺼운 이산화탄소 대기',
    formation: '지구와 비슷한 재료로 태어났지만 강력한 온실효과가 전혀 다른 환경을 만들었어요.',
    origin: '밤하늘에서 유난히 아름답고 밝아 로마의 사랑과 미의 여신 비너스 이름이 붙었어요.',
    satellites: '자연위성 없음 · Mariner 2 · Magellan',
    smallBodies: '금성 궤도 안쪽에서 태양을 도는 아티라 소행성군을 함께 살펴볼 수 있어요.',
    source: 'https://science.nasa.gov/venus/facts/',
  },
  {
    id: 'earth', body: Body.Earth, name: '지구', english: 'EARTH', order: '03', diameter: '12,742 km', day: '23시간 56분', year: '365.25일',
    visualClass: 'solar-earth', orbitWidth: 46, orbitHeight: 34, duration: 3,
    composition: '철·니켈 핵, 규산염 맨틀과 지각, 액체 물',
    formation: '약 45억 년 전 미행성의 충돌과 결합으로 성장했고, 이후 물과 대기가 자리 잡았어요.',
    origin: '신의 이름이 아닌, 땅을 뜻하는 고대 영어·게르만어 계열의 말에서 유래했어요.',
    satellites: '달 · Terra · Aqua · Landsat 관측 위성군',
    smallBodies: '근지구소행성은 지구 궤도 가까이를 지나며 행성 방어 연구의 핵심 대상이에요.',
    source: 'https://science.nasa.gov/earth/facts/',
  },
  {
    id: 'mars', body: Body.Mars, name: '화성', english: 'MARS', order: '04', diameter: '6,779 km', day: '24시간 37분', year: '687 지구일',
    visualClass: 'solar-mars', orbitWidth: 58, orbitHeight: 43, duration: 5.643,
    composition: '철·마그네슘 광물과 산화철이 많은 암석 지표',
    formation: '초기 태양계의 암석 물질이 뭉쳐 만들어졌고, 과거에는 액체 물이 흐른 흔적을 남겼어요.',
    origin: '붉은 빛이 피를 떠올리게 해 로마의 전쟁 신 마르스 이름을 얻었어요.',
    satellites: '포보스·데이모스 · Viking · MRO · Curiosity · Perseverance',
    smallBodies: '화성과 목성 사이에는 태양계 소행성 대부분이 모인 주 소행성대가 있어요.',
    source: 'https://science.nasa.gov/mars/facts/',
  },
  {
    id: 'jupiter', body: Body.Jupiter, name: '목성', english: 'JUPITER', order: '05', diameter: '139,820 km', day: '9시간 56분', year: '11.86년',
    visualClass: 'solar-jupiter', orbitWidth: 68, orbitHeight: 54, duration: 35.58,
    composition: '수소와 헬륨이 대부분인 거대 가스 행성',
    formation: '먼저 만들어진 무거운 핵이 주변의 수소와 헬륨을 빠르게 끌어모으며 거대해졌어요.',
    origin: '태양계에서 가장 큰 행성답게 로마 신들의 왕 유피테르 이름이 붙었어요.',
    satellites: '이오·유로파·가니메데·칼리스토 · Galileo · Juno',
    smallBodies: '목성 앞뒤 라그랑주점에는 같은 궤도를 공유하는 트로이 소행성군이 모여 있어요.',
    source: 'https://science.nasa.gov/jupiter/facts/',
  },
  {
    id: 'saturn', body: Body.Saturn, name: '토성', english: 'SATURN', order: '06', diameter: '116,460 km', day: '10시간 42분', year: '29.45년',
    visualClass: 'solar-saturn', orbitWidth: 76, orbitHeight: 64, duration: 88.35,
    composition: '수소·헬륨과 얼음·암석 조각으로 된 고리',
    formation: '바깥 태양계의 차가운 영역에서 핵이 성장한 뒤 많은 가스를 붙잡아 형성됐어요.',
    origin: '로마의 농경 신 사투르누스의 이름을 물려받았어요.',
    satellites: '타이탄·엔셀라두스·레아·이아페투스 · Pioneer 11 · Voyager · Cassini',
    smallBodies: '토성과 천왕성 사이를 오가는 센타우루스 천체는 소행성과 혜성의 성질을 함께 보여줘요.',
    source: 'https://science.nasa.gov/saturn/facts/',
  },
  {
    id: 'uranus', body: Body.Uranus, name: '천왕성', english: 'URANUS', order: '07', diameter: '50,724 km', day: '17시간 14분', year: '84년',
    visualClass: 'solar-uranus', orbitWidth: 84, orbitHeight: 74, duration: 252,
    composition: '물·암모니아·메테인 성분과 수소·헬륨 대기',
    formation: '태양계 바깥의 차가운 재료가 모여 얼음 거인이 되었고, 거대한 충돌로 옆으로 누웠을 가능성이 커요.',
    origin: '그리스 신화에서 하늘을 상징하는 우라노스의 이름을 사용해요.',
    satellites: '미란다·아리엘·움브리엘·티타니아·오베론 · Voyager 2',
    smallBodies: '바깥쪽에는 해왕성 궤도와 연결되는 얼음 천체군이 이어져 있어요.',
    source: 'https://science.nasa.gov/uranus/facts/',
  },
  {
    id: 'neptune', body: Body.Neptune, name: '해왕성', english: 'NEPTUNE', order: '08', diameter: '49,244 km', day: '16시간 6분', year: '164.8년',
    visualClass: 'solar-neptune', orbitWidth: 92, orbitHeight: 84, duration: 494.4,
    composition: '물·암모니아·메테인 성분과 수소·헬륨 대기',
    formation: '차가운 바깥 태양계에서 형성된 뒤 초기 행성들의 중력 상호작용으로 지금 궤도에 자리 잡았어요.',
    origin: '짙은 푸른빛 때문에 로마의 바다 신 넵투누스 이름이 붙었어요.',
    satellites: '트리톤·네레이드·프로테우스 · Voyager 2',
    smallBodies: '궤도 너머 카이퍼대에는 명왕성을 포함한 수많은 얼음 소천체가 있어요.',
    source: 'https://science.nasa.gov/neptune/facts/',
  },
]

function getAzimuthLabel(azimuth) {
  if (azimuth >= 157.5 && azimuth < 202.5) return '남쪽'
  if (azimuth >= 112.5 && azimuth < 157.5) return '남동쪽'
  if (azimuth >= 202.5 && azimuth < 247.5) return '남서쪽'
  if (azimuth >= 67.5 && azimuth < 112.5) return '동쪽'
  if (azimuth >= 247.5 && azimuth < 292.5) return '서쪽'
  return azimuth < 180 ? '북동쪽' : '북서쪽'
}

export const useAstronomyStore = defineStore('astronomy', {
  state: () => ({
    currentTime: new Date(),
    constellationCatalog: constellationCatalogSeed,
    solarSystemSun: solarSystemSunSeed,
    solarSystemPlanets: solarSystemPlanetsSeed,
    selectedSolarPlanetId: 'earth',
    solarSystemPlaying: false,
  }),
  getters: {
    featuredConstellation() {
      const weatherStore = useWeatherStore()
      return this.constellationCatalog[weatherStore.selectedCity.constellation] ?? this.constellationCatalog.독수리자리
    },
    visiblePlanet() {
      const weatherStore = useWeatherStore()
      const selectedCity = weatherStore.selectedCity
      const observer = new Observer(selectedCity.lat, selectedCity.lng, 0)
      const positions = planetDefinitions.map((planet) => {
        const equatorial = Equator(planet.body, this.currentTime, observer, true, true)
        const horizontal = Horizon(this.currentTime, observer, equatorial.ra, equatorial.dec, 'normal')
        return { ...planet, altitude: horizontal.altitude, azimuth: horizontal.azimuth }
      })
      const southernPlanets = positions.filter((planet) => (
        planet.altitude > 0 && planet.azimuth >= 90 && planet.azimuth <= 270
      ))
      const aboveHorizon = positions.filter((planet) => planet.altitude > 0)
      const pool = southernPlanets.length ? southernPlanets : (aboveHorizon.length ? aboveHorizon : positions)
      const planet = [...pool].sort((a, b) => b.altitude - a.altitude)[0]
      const timeLabel = new Intl.DateTimeFormat('ko-KR', {
        hour: '2-digit', minute: '2-digit', hour12: false,
        timeZone: selectedCity.timezone ?? 'Asia/Seoul',
      }).format(this.currentTime)
      const direction = getAzimuthLabel(planet.azimuth)
      const isSouthern = southernPlanets.includes(planet)

      return {
        ...planet,
        direction,
        timeLabel,
        positionLabel: `${direction} · 고도 ${Math.round(planet.altitude)}° · ${timeLabel}`,
        summary: isSouthern
          ? `현재 ${selectedCity.name}의 남쪽 하늘에서 가장 높이 떠 있는 육안 행성이에요.`
          : `현재 남쪽 하늘에 뜬 육안 행성이 없어, 지평선 위에서 가장 높은 행성을 표시했어요.`,
      }
    },
    planetVisualClass() {
      return this.visiblePlanet.visualClass
    },
    deepSkyNews() {
      const weatherStore = useWeatherStore()
      const selectedCity = weatherStore.selectedCity
      const southernHemisphere = selectedCity.lat < 0

      if (southernHemisphere) {
        return {
          regionLabel: '남반구 하늘',
          cluster: {
            tag: 'SOUTHERN CLUSTER · NASA HUBBLE',
            title: '오메가 센타우리 NGC 5139',
            description: '남반구에서 맨눈으로도 만나는 거대한 별의 도시. 약 1천만 개의 별이 한곳에 모여 있어요.',
            lead: '오메가 센타우리는 우리 은하에서 가장 크고 밝은 구상성단 가운데 하나예요. 약 1천만 개의 별이 구형으로 빽빽하게 모여 있어, 남반구의 어두운 하늘에서는 맨눈으로도 희미한 빛 덩어리를 찾을 수 있습니다.',
            image: nasaOmegaCentauriImage,
            imageAlt: '허블 우주망원경이 촬영한 오메가 센타우리 구상성단',
            facts: [
              { label: '얼마나 큰가요?', text: '약 1천만 개의 별이 모인 거대한 구상성단으로, 지구에서 약 17,700광년 떨어져 있어요.' },
              { label: '어떻게 보이나요?', text: '남반구의 어두운 하늘에서는 맨눈으로도 흐릿한 빛 덩어리처럼 보이고, 쌍안경으로 보면 둥근 중심부가 더 선명해져요.' },
              { label: `${selectedCity.name} 관측 노트`, text: '남쪽 시야가 넓고 달빛이 약한 밤에 센타우루스자리 방향을 천천히 훑어보세요.' },
            ],
            sourceLabel: 'NASA Hubble 오메가 센타우리 상세정보',
            source: 'https://science.nasa.gov/image-detail/hubble-omegacent-stsci-01j1x2d1fz3vqw4bkaqycbsfw5/',
          },
          nebula: {
            tag: 'SOUTHERN NEBULA · NASA WEBB',
            title: '용골자리성운 NGC 3324',
            description: '남반구의 대표적인 별 탄생 지역. 웹이 포착한 ‘우주 절벽’에서 어린 별의 흔적을 만나요.',
            lead: '용골자리성운의 NGC 3324는 젊은 별의 강한 자외선과 항성풍이 거대한 가스 벽을 깎아 만든 별 탄생 지역이에요. 제임스 웹의 근적외선 영상은 먼지 너머의 어린 별까지 보여줍니다.',
            image: nasaCarinaImage,
            imageAlt: '제임스 웹 우주망원경이 촬영한 용골자리성운의 우주 절벽',
            facts: [
              { label: '어디에 있나요?', text: '남반구의 용골자리 방향, 지구에서 약 7,600광년 떨어진 NGC 3324 영역입니다.' },
              { label: '사진 속 절벽', text: '갈색과 주황색의 산맥처럼 보이는 가장자리는 가스와 먼지이며, 위쪽의 푸른 영역에는 갓 태어난 별들이 드러나요.' },
              { label: `${selectedCity.name} 관측 노트`, text: '남쪽 하늘이 어둡고 탁 트인 곳에서 용골자리 방향을 찾아보세요. 사진 같은 구조는 대형 망원경의 영상으로 확인할 수 있어요.' },
            ],
            sourceLabel: 'NASA Webb 용골자리성운 상세정보',
            source: 'https://science.nasa.gov/asset/webb/cosmic-cliffs-in-the-carina-nebula-nircam-image/',
          },
          galaxy: {
            tag: 'SOUTHERN GALAXY · NASA HUBBLE',
            title: '대마젤란은하 LMC',
            description: '남반구에서 만나는 우리 은하의 이웃. 맨눈에는 희미한 구름 같은 빛으로 보여요.',
            lead: '대마젤란은하는 우리 은하 가까이에 있는 위성은하로, 남반구의 어두운 하늘에서 희미하게 퍼진 빛처럼 보입니다. 활발한 별 탄생 영역을 품고 있어 천문 관측의 중요한 대상이에요.',
            image: nasaLargeMagellanicCloudImage,
            imageAlt: '남반구 하늘에서 촬영한 대마젤란은하',
            facts: [
              { label: '어떤 은하인가요?', text: '우리 은하 주변을 도는 위성은하로, 황새치자리와 테이블산자리 방향에서 넓게 펼쳐져 보여요.' },
              { label: '무엇을 볼 수 있나요?', text: '수많은 별과 성단, 그리고 거대한 타란툴라성운을 포함한 별 탄생 지역이 모여 있습니다.' },
              { label: `${selectedCity.name} 관측 노트`, text: '도심을 벗어나 남쪽 시야를 확보한 뒤, 별 하나가 아니라 구름처럼 번진 넓은 빛을 찾아보세요.' },
            ],
            sourceLabel: 'NASA Hubble 대마젤란은하 이미지',
            source: 'https://science.nasa.gov/asset/hubble/ground-image-of-large-magellanic-cloud/',
          },
        }
      }

      return {
        regionLabel: '북반구 하늘',
        cluster: {
          tag: 'NORTHERN CLUSTER · NASA HUBBLE',
          title: '헤르쿨레스 구상성단 M13',
          description: '북반구 여름 하늘에서 쌍안경으로 찾는 10만 개 이상의 별 무리. 작은 빛구름처럼 보여요.',
          lead: 'M13은 헤르쿨레스자리에 자리한 북반구의 대표적인 구상성단이에요. 10만 개가 넘는 별이 둥글고 빽빽하게 모여 있으며, 광공해가 적은 곳에서는 쌍안경만으로도 희미한 솜뭉치 같은 모습을 찾을 수 있습니다.',
          image: nasaM13Image,
          imageAlt: '촘촘한 별이 모여 있는 헤르쿨레스 구상성단 M13',
          facts: [
            { label: '얼마나 먼가요?', text: '지구에서 약 25,000광년 떨어져 있으며, 10만 개가 넘는 별이 중력으로 모여 있어요.' },
            { label: '언제 잘 보이나요?', text: '북반구에서는 여름, 특히 7월 무렵 헤르쿨레스자리에서 쌍안경으로 찾기 좋아요.' },
            { label: `${selectedCity.name} 관측 노트`, text: '도심 불빛을 피하고 달빛이 약한 밤, 헤르쿨레스자리의 사각형 몸통 가장자리를 천천히 훑어보세요.' },
          ],
          sourceLabel: 'NASA M13 이미지 상세정보',
          source: 'https://science.nasa.gov/image-detail/m13-xlarge_web/',
        },
        nebula: {
          tag: 'NORTHERN NEBULA · NASA WEBB',
          title: '독수리성운 M16',
          description: '북반구 여름 남쪽 하늘에서 만나는 별 탄생 지역. 어두운 하늘과 망원경이 필요해요.',
          lead: '창조의 기둥은 독수리성운 안에 있는 거대한 가스와 먼지 구조예요. 웹 우주망원경의 근적외선 관측은 먼지 속에서 막 태어난 어린 별들을 선명하게 드러냅니다.',
          image: nasaPillarsImage,
          imageAlt: '제임스 웹 우주망원경이 촬영한 독수리성운의 창조의 기둥',
          facts: [
            { label: '어떤 천체인가요?', text: '뱀자리 방향 약 6,500광년 거리에 있는 발광성운으로, 지금도 새로운 별이 만들어지는 영역입니다.' },
            { label: '사진 속 붉은 빛', text: '기둥 가장자리의 붉고 물결치는 부분은 어린 별이 내뿜은 물질이 주변 가스와 부딪치며 생긴 흔적이에요.' },
            { label: `${selectedCity.name} 관측 노트`, text: '북반구 여름 남쪽 하늘에서 찾을 수 있지만, 기둥 구조를 보려면 큰 망원경과 매우 어두운 하늘이 필요해요.' },
          ],
          sourceLabel: 'NASA Webb 이미지 상세정보',
          source: 'https://science.nasa.gov/asset/webb/pillars-of-creation-nircam-image/',
        },
        galaxy: {
          tag: 'NORTHERN GALAXY · NASA HUBBLE',
          title: '안드로메다은하 M31',
          description: '북반구 늦여름부터 높아지는 우리 은하의 이웃. 어두운 곳에서는 맨눈으로도 보여요.',
          lead: '약 250만 광년 떨어진 안드로메다은하는 우리 은하에서 가장 가까운 거대 나선은하예요. 허블은 은하를 작은 구역으로 나누어 별이 만들어져 온 역사를 읽었습니다.',
          image: nasaAndromedaImage,
          imageAlt: '허블 우주망원경이 관측한 안드로메다은하',
          facts: [
            { label: '얼마나 먼가요?', text: '지구에서 약 250만 광년 떨어져 있으며, 안드로메다자리 방향에 자리합니다.' },
            { label: '허블이 본 변화', text: '푸른 영역에는 비교적 최근 생성된 무거운 별이 많고, 붉은 영역에는 오래 살아온 가벼운 별이 더 많이 분포해요.' },
            { label: `${selectedCity.name} 관측 노트`, text: '북반구 늦여름에는 북동쪽 하늘에서 점차 높아져요. 광공해가 적은 곳에서 흐릿하고 길쭉한 빛 얼룩을 찾아보세요.' },
          ],
          sourceLabel: 'NASA Hubble 이미지 상세정보',
          source: 'https://science.nasa.gov/asset/hubble/andromeda-galaxy/',
        },
      }
    },
    selectedSolarPlanet() {
      return this.selectedSolarPlanetId === 'sun'
        ? this.solarSystemSun
        : this.solarSystemPlanets.find((planet) => planet.id === this.selectedSolarPlanetId) ?? this.solarSystemPlanets[2]
    },
  },
  actions: {
    startClock() {
      window.clearInterval(clockTimer)
      this.currentTime = new Date()
      clockTimer = window.setInterval(() => {
        this.currentTime = new Date()
      }, 60000)
    },
    stopClock() {
      window.clearInterval(clockTimer)
      clockTimer = undefined
    },
    selectSolarPlanet(planetId) {
      this.selectedSolarPlanetId = planetId
    },
    getSolarOrbitStyle(planet) {
      const longitude = EclipticLongitude(planet.body, this.currentTime)
      const orbitAngle = longitude - 90

      return {
        '--orbit-w': `${planet.orbitWidth}%`,
        '--orbit-h': `${planet.orbitHeight}%`,
        '--orbit-speed': `${planet.duration}s`,
        '--orbit-angle': `${orbitAngle}deg`,
        '--orbit-counter-angle': `${-orbitAngle}deg`,
      }
    },
  },
})
