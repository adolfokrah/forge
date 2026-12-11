import { ONBOARDED, wasToured } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'

/** Continue on the Welcome page: remember setup is done, go Home, and show the tour the first time. */
export function useFinishOnboarding(): { finish: () => void } {
  const go = useUi((s) => s.go)
  const setTourOpen = useUi((s) => s.setTourOpen)
  const finish = (): void => {
    try {
      localStorage.setItem(ONBOARDED, '1')
    } catch {
      // storage unavailable: onboarding shows again next time
    }
    go('home')
    if (!wasToured()) setTourOpen(true)
  }
  return { finish }
}
