import { useEffect, useState } from 'react'
import type { UpdateStatus } from '@shared/models'
import { checkForUpdates, installUpdate, useUpdateStatus } from '@renderer/queries/updates'

/** Forge's own update for the status bar, and the answer to "Check for Updates" from the palette. */
export function useUpdateItem(): { s: UpdateStatus; asked: string | null; install: () => void } {
  // Where Forge's own update is up to; main pushes each change.
  const s = useUpdateStatus()
  // Set while answering "Check for Updates" from the palette, then cleared.
  const [asked, setAsked] = useState<string | null>(null)
  useEffect(() => {
    const onAsk = (): void => {
      void checkForUpdates().then((r) => {
        setAsked(r.success && r.data ? 'checking' : 'Updates work in the installed Forge app.')
      })
    }
    window.addEventListener('forge:check-updates', onAsk)
    return () => window.removeEventListener('forge:check-updates', onAsk)
  }, [])
  useEffect(() => {
    if (!asked) return
    // An answer stays for a few seconds; a check that never answers (offline) gives up.
    const waiting = asked === 'checking' && (s.state === 'checking' || s.state === 'idle')
    const t = setTimeout(() => setAsked(null), waiting ? 20_000 : 6000)
    return () => clearTimeout(t)
  }, [asked, s.state])
  return { s, asked, install: installUpdate }
}
