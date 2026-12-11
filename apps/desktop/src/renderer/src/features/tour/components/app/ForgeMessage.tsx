import { Icon } from '@renderer/components/ui/Icon'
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
  /** Shown under the reply, like the "Open in the Preview" card. */
  after?: React.ReactNode
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div className={cn('msg tour-in', shown && 'on', !shown && 'tour-gone')} data-tour={anchor}>
      <div className="msg-head">
        <span className="avatar agent">
          <Icon name="sparkle" size={12} />
        </span>
        Forge
      </div>
      <div className="msg-body">
        {children}
        {reply && <div className="md">{reply}</div>}
        {after}
        {working && (
          <div className="thinking">
            <Icon name="loading" spin />
            <span className="shimmer">Working…</span>
          </div>
        )}
      </div>
    </div>
  )
}
