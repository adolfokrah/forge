import { useVideoViewer } from '@renderer/stores/videoViewer'
import { mediaName } from '../lib/media-player'

/** The video open in the viewer (if any), its name, and what the dialog does. */
export function useVideoViewerPanel(): {
  src: string | null
  name: string
  startAt: number
  close: () => void
  /** Focus goes to the player, so space and the arrows work at once. */
  onOpenAutoFocus: (e: Event) => void
} {
  const { src, startAt, close } = useVideoViewer()
  return {
    src,
    name: src ? mediaName(src) : '',
    startAt,
    close,
    onOpenAutoFocus: (e) => {
      e.preventDefault()
      const box = (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>(
        '[role="group"][aria-label="Video"]'
      )
      box?.focus()
    }
  }
}
