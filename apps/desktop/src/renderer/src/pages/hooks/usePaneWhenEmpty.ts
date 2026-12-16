import { useEffect, useRef } from 'react'
import { useUi } from '@renderer/stores/ui'

/**
 * The pane with nothing open in it gets out of the way: closing the last tab hides it (the
 * chat takes the whole width). Showing it again with nothing open opens the project's main
 * tab (its site, Motion or Design). Hidden this way, it comes back by itself when something
 * opens (another project with tabs, a tab opened from a card).
 */
export function usePaneWhenEmpty(nothingOpen: boolean, openMain: () => void): void {
  const paneHidden = useUi((s) => s.paneHidden)
  const setPaneHidden = useUi((s) => s.setPaneHidden)
  const wasHidden = useRef(paneHidden)
  // Hidden by this (not by the person): it comes back once something is open again.
  const hidByEmpty = useRef(false)
  useEffect(() => {
    const justShown = wasHidden.current && !paneHidden
    wasHidden.current = paneHidden
    if (!nothingOpen) {
      if (hidByEmpty.current && paneHidden) setPaneHidden(false)
      hidByEmpty.current = false
      return
    }
    const t = setTimeout(() => {
      if (justShown) return openMain()
      if (!paneHidden) {
        hidByEmpty.current = true
        setPaneHidden(true)
      }
    }, 0)
    return () => clearTimeout(t)
  }, [nothingOpen, paneHidden]) // eslint-disable-line react-hooks/exhaustive-deps
}
