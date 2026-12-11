import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { pageLabel } from '../lib/page-label'
import { usePreviewCard } from '../hooks/usePreviewCard'

/** "See it in the Preview": opens the page the AI just built on. */
export function PreviewCard({
  projectId,
  path,
  reply,
  ready
}: {
  projectId: string
  path: string
  /** The reply's text: the card's picture is saved for this reply. */
  reply: string
  /** The reply is finished (the picture is taken then, once). */
  ready: boolean
}): React.JSX.Element {
  const { shot, open } = usePreviewCard({ projectId, path, reply, ready })
  return (
    <button type="button" className="page-card" title="Open it in the Preview" onClick={open}>
      <span className={cn('page-card-shot', (!ready || shot.isFetching) && 'loading')}>
        {shot.data ? (
          <img src={shot.data} alt="" />
        ) : (
          ready && !shot.isFetching && <Icon name="browser" size={22} />
        )}
      </span>
      <span className="page-card-foot">
        <Icon name="browser" size={14} />
        <span className="page-card-text">
          <b>{pageLabel(path)}</b>
          <span className="muted">Open in the Preview</span>
        </span>
        <Icon name="arrow-right" size={14} />
      </span>
    </button>
  )
}
