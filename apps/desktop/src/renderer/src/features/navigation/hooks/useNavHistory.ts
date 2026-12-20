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

/**
 * Records each page the person visits (except Setup), for the Back and Forward buttons. Call
 * once. A move often changes several settings one after the other (New chat sets the page,
 * then clears the project's full page), so the place is read once they have all settled, never
 * halfway.
 */
export function useNavHistory(): void {
  useEffect(() => {
    let queued = false
    const note = (): void => {
      if (queued) return
      queued = true
      queueMicrotask(() => {
        queued = false
        const place = here()
        if (place.page === 'onboarding' || useNav.getState().moving) return
        useNav.getState().record(place)
      })
    }
    note()
    const offs = [useUi.subscribe(note), useProjects.subscribe(note)]
    return () => offs.forEach((off) => off())
  }, [])
}
