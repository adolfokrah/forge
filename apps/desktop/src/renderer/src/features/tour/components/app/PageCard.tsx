import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** "Open in the Preview" under a reply, drawn like the chat's own card, with the page's picture. */
export function PageCard({
  page,
  shown,
  children
}: {
  /** The page's name, like "Home page". */
  page: string
  shown: boolean
  /** The picture of the page. */
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <span
      className={cn('page-card tour-in', shown && 'on', !shown && 'tour-gone')}
      data-tour="page-card"
    >
      <span className="page-card-shot tour-page-shot">
        <span>{children}</span>
      </span>
      <span className="page-card-foot">
        <Icon name="browser" size={14} />
        <span className="page-card-text">
          <b>{page}</b>
          <span className="muted">Open in the Preview</span>
        </span>
        <Icon name="arrow-right" size={14} />
      </span>
    </span>
  )
}
