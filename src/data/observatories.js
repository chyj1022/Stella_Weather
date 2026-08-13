// 홈 관측 플래너와 세계 지도에서 함께 사용하는 고정 천문대 메타데이터입니다.
export const observatoryPrograms = (observation, planetarium, education) => ({
  observation,
  planetarium,
  education,
})

export const cityObservatoryCatalog = {
  city_01: { name: '노원우주학교', address: '서울 노원구 동일로205길 13', programs: observatoryPrograms(true, true, true) },
  city_02: { name: '송암스페이스센터', address: '경기 양주시 장흥면 권율로185번길 103', programs: observatoryPrograms(true, true, true) },
  city_03: { name: '금련산청소년수련원 천문대', address: '부산 수영구 황령산로 156', programs: observatoryPrograms(true, true, true) },
  city_04: { name: '제주별빛누리공원', address: '제주 제주시 선돌목동길 60', programs: observatoryPrograms(true, true, true) },
  city_05: { name: '강화천문과학관', address: '인천 강화군 하점면 강화서로 915-1', programs: observatoryPrograms(true, true, true) },
  city_06: { name: '대전시민천문대', address: '대전 유성구 과학로 213-48', programs: observatoryPrograms(true, true, true) },
  city_07: { name: '국립대구과학관 천문대', address: '대구 달성군 유가읍 테크노대로6길 20', programs: observatoryPrograms(true, true, true) },
  city_08: { name: '국립광주과학관 별빛천문대', address: '광주 북구 첨단과기로 235', programs: observatoryPrograms(true, true, true) },
  city_09: { name: '울산과학관 천체관측실', address: '울산 남구 남부순환도로 111', programs: observatoryPrograms(true, true, true) },
  city_10: { name: '세종천문대', address: '세종 전의면 원직이길 20', programs: observatoryPrograms(true, false, true) },
  city_11: { name: '강원도청소년수련원 별관측소', address: '강원 춘천시 신샘밭로 89', programs: observatoryPrograms(true, false, true) },
  city_12: { name: '강릉하슬라별빛천문대', address: '강원 강릉시 사천면 과학단지로 106-11', programs: observatoryPrograms(true, true, true) },
  city_13: { name: '좌구산천문대', address: '충북 증평군 증평읍 솟점말길 187', programs: observatoryPrograms(true, true, true) },
  city_14: { name: '전북대학교 천문대', address: '전북 전주시 덕진구 백제대로 567', programs: observatoryPrograms(true, false, true) },
  city_15: { name: '울산과학관 천체관측실', address: '울산 남구 남부순환도로 111', programs: observatoryPrograms(true, true, true) },
  city_16: { name: '대왕암공원 관측 지점', address: '울산 동구 등대로 95', programs: observatoryPrograms(true, false, false) },
  city_17: { name: '강동몽돌해변 관측 지점', address: '울산 북구 동해안로 1650', programs: observatoryPrograms(true, false, false) },
  city_18: { name: '영남알프스 복합웰컴센터', address: '울산 울주군 상북면 알프스온천5길 103-8', programs: observatoryPrograms(true, false, false) },
  city_19: { name: '구조라해수욕장 관측 지점', address: '경남 거제시 일운면 구조라리', programs: observatoryPrograms(true, false, false) },
  city_27: { name: '별마로천문대', address: '강원 영월군 영월읍 천문대길 397', programs: observatoryPrograms(true, true, true) },
}

export const countryObservatoryCatalog = {
  USA: { name: 'Haas Public Observatory', address: '600 Independence Ave SW, Washington, DC', programs: observatoryPrograms(true, false, true) },
  JPN: { name: '일본 국립천문대 미타카', address: '2-21-1 Osawa, Mitaka, Tokyo', programs: observatoryPrograms(true, false, true) },
  GBR: { name: 'Royal Observatory Greenwich', address: 'Blackheath Ave, London SE10 8XJ', programs: observatoryPrograms(true, true, true) },
  FRA: { name: 'Observatoire de Paris', address: '61 Avenue de l’Observatoire, Paris', programs: observatoryPrograms(true, false, true) },
  DEU: { name: 'Archenhold Observatory', address: 'Alt-Treptow 1, Berlin', programs: observatoryPrograms(true, true, true) },
  CHN: { name: 'Beijing Ancient Observatory', address: '2 Dongbiaobei Hutong, Beijing', programs: observatoryPrograms(true, false, true) },
  IND: { name: 'Nehru Planetarium', address: 'Teen Murti House, New Delhi', programs: observatoryPrograms(false, true, true) },
  AUS: { name: 'Mount Stromlo Observatory', address: 'Cotter Rd, Weston Creek ACT', programs: observatoryPrograms(true, false, true) },
  ESP: { name: 'Real Observatorio de Madrid', address: 'Calle de Alfonso XII 3, Madrid', programs: observatoryPrograms(true, false, true) },
  CHL: { name: 'Observatorio Cerro Calán', address: 'Camino El Observatorio 1515, Santiago', programs: observatoryPrograms(true, false, true) },
  NZL: { name: 'Space Place at Carter Observatory', address: '40 Salamanca Rd, Wellington', programs: observatoryPrograms(true, true, true) },
  SGP: { name: 'Science Centre Observatory', address: '15 Science Centre Rd, Singapore', programs: observatoryPrograms(true, false, true) },
}

export const observatoryProgramTypes = [
  { id: 'observation', label: '천체 관측', symbol: '⌾' },
  { id: 'planetarium', label: '천체투영', symbol: '◐' },
  { id: 'education', label: '교육', symbol: '◇' },
]


