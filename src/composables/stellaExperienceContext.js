import { inject } from 'vue'

export const stellaExperienceKey = Symbol('stella-experience')

export function useStellaExperience() {
  const experience = inject(stellaExperienceKey)
  if (!experience) throw new Error('StellaExperienceProvider 안에서 사용해야 합니다.')
  return experience
}
