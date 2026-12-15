import { cn } from '@renderer/lib/cn'

/** A reply from Forge: its steps, then (once done) what it says. Hidden until `shown`. */
export function ForgeMessage({
  shown,
  working,
  reply,
  anchor,
  after,
  children
}: {
  shown: boolean
  working: boolean
  /** The reply's text, or null while it works. */
  reply: string | null
  /** A `data-tour` name for this message, for the camera. */
  anchor?: string
  /** Shown under the reply, like the page card. */
  after?: React.ReactNode
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'tour-in flex flex-col gap-2 leading-[1.6]',
        shown && 'on',
        !shown && 'tour-gone'
      )}
      data-tour={anchor}
    >
      {children}
      {reply && <p className="text-text-muted">{reply}</p>}
      {after}
      {working && (
        <div className="flex items-center gap-2 text-text-faint">
          <i className="size-3 animate-spin rounded-full border-[1.5px] border-line border-t-paper" />
          Working…
        </div>
      )}
    </div>
  )
}
