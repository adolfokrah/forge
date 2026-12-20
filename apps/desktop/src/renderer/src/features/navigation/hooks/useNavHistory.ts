import { useEffect } from 'react'
import { canStep } from '../lib/history'
import { exists, here, useNav } from '@renderer/stores/navigation'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/** Whether Back / Forward have somewhere to go. */
export function useNavCan(): { back: boolean; forward: boolean } {
  const history = useNav((s) => s.history)
  return { back: canStep(history, -1, exists), forward: canStep(history, 1, exists) }
}

/** Records each page the person visits (except Setup), for the Back and Forward buttons. Call once. */
export function useNavHistory(): void {
  useEffect(() => {
    const note = (): void => {
      const place = here()
      if (place.page === 'onboarding' || useNav.getState().moving) return
      useNav.getState().record(place)
    }
    note()
    const offs = [useUi.subscribe(note), useProjects.subscribe(note)]
    return () => offs.forEach((off) => off())
  }, [])
}
