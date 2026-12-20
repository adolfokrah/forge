import { useUi } from '@renderer/stores/ui'
import { latestRelease, releaseFor, type Release } from '../lib/releases'
import { rememberSeen } from '../lib/seen'

/** The sidebar's "What's new" card: the notes on offer, opening them, or dismissing the card. */
export function useWhatsNewCard(): {
  release: Release | undefined
  open: () => void
  dismiss: () => void
} {
  const pending = useUi((s) => s.whatsNewPending)
  const setOpen = useUi((s) => s.setWhatsNewOpen)
  const setPending = useUi((s) => s.setWhatsNewPending)
  const release = pending ? (releaseFor(pending) ?? latestRelease()) : undefined
  return {
    release,
    open: () => setOpen(true),
    dismiss: () => {
      if (pending) rememberSeen(pending)
      setPending(null)
    }
  }
}
