import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'

/** The video editor for the open video (a page on this computer), with its loading and error states. */
export function MotionEditor({
  url,
  loading,
  error,
  onRetry,
  frameRef
}: {
  url: string | null
  loading: boolean
  error: string | null
  onRetry: () => void
  /** The frame, so Forge hears only this editor's messages. */
  frameRef: React.RefObject<HTMLIFrameElement | null>
}): React.JSX.Element {
  if (error)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-[13.5px] text-text-muted">{error}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  if (loading || !url)
    return (
      <div
        className="flex flex-1 items-center justify-center gap-2 text-[13.5px] text-text-muted"
        role="status"
      >
        <Spinner /> Opening the editor…
      </div>
    )
  return (
    <iframe
      key={url}
      ref={frameRef}
      src={url}
      title="Video editor"
      className="min-h-0 w-full flex-1 border-0 bg-ink"
      allow="fullscreen; clipboard-read; clipboard-write; autoplay"
    />
  )
}
