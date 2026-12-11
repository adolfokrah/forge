import { ONBOARDED } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'

/** Continue on the Welcome page: remember setup is done and go Home. */
export function useFinishOnboarding(): { finish: () => void } {
  const go = useUi((s) => s.go)
  const finish = (): void => {
    try {
      localStorage.setItem(ONBOARDED, '1')
    } catch {
      // storage unavailable: onboarding shows again next time
    }
    go('home')
  }
  return { finish }
}
