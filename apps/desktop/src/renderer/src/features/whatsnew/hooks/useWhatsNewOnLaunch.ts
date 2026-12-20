import { useEffect } from 'react'
import { unwrap } from '@renderer/lib/query'
import { wasOnboarded } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'
import { latestRelease } from '../lib/releases'
import { lastSeenVersion, rememberSeen, shouldShowWhatsNew } from '../lib/seen'

/**
 * At launch, asks the sidebar to offer this version's notes when the app was just updated.
 * A first install only remembers its version, so it never gets notes for changes it didn't
 * have to learn.
 */
export function useWhatsNewOnLaunch(): void {
  const setPending = useUi((s) => s.setWhatsNewPending)
  useEffect(() => {
    let live = true
    unwrap(window.forge.app.getInfo())
      .then((info) => {
        if (!live) return
        // A dev build reads as the newest notes, so the card can be seen before a release.
        const version = import.meta.env.DEV
          ? (latestRelease()?.version ?? info.version)
          : info.version
        const usedBefore = wasOnboarded()
        if (!usedBefore) rememberSeen(version)
        // A dev build offers the card at every launch, seen or not, set up or not.
        if (import.meta.env.DEV || shouldShowWhatsNew(version, lastSeenVersion(), usedBefore))
          setPending(version)
      })
      .catch(() => {
        // no version, no notes
      })
    return () => {
      live = false
    }
  }, [setPending])
}
