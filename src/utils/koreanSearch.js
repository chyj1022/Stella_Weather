const initialConsonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const modernInitialConsonants = 'ᄀᄁᄂᄃᄄᄅᄆᄇᄈᄉᄊᄋᄌᄍᄎᄏᄐᄑᄒ'

export function normalizeSearchText(value = '') {
  return [...String(value).normalize('NFKC')]
    .map((character) => {
      const consonantIndex = modernInitialConsonants.indexOf(character)
      return consonantIndex >= 0 ? initialConsonants[consonantIndex] : character
    })
    .join('')
    .replaceAll(' ', '')
    .toLowerCase()
}

export function getInitialConsonants(value = '') {
  return [...String(value)]
    .map((character) => {
      const syllableIndex = character.charCodeAt(0) - 0xac00
      if (syllableIndex < 0 || syllableIndex > 11171) return character
      return initialConsonants[Math.floor(syllableIndex / 588)]
    })
    .join('')
}

export function matchesKoreanKeyword(values, keyword) {
  const normalizedKeyword = normalizeSearchText(keyword)
  if (!normalizedKeyword) return true

  return values.some((value) => {
    const normalizedValue = normalizeSearchText(value)
    return normalizedValue.includes(normalizedKeyword)
      || getInitialConsonants(value).includes(normalizedKeyword)
  })
}
