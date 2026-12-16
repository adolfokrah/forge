import { usePreviewCard } from '../hooks/usePreviewCard'
import { PreviewCardView } from './PreviewCardView'

/** A page the AI built (.pcard): its picture, its name and path; opens it in the Preview. */
export function PreviewCard({
  projectId,
  path,
  reply,
  ready,
  big = false
}: {
  projectId: string
  path: string
  /** The reply's text: the card's picture is saved for this reply. */
  reply: string
  /** The reply is finished (the picture is taken then, once). */
  ready: boolean
  /** The first card of a reply: taller, and says where it opens. */
  big?: boolean
}): React.JSX.Element {
  const { shot, open } = usePreviewCard({ projectId, path, reply, ready })
  return (
    <PreviewCardView
      path={path}
      picture={
        shot.data ? (
          <img
            src={shot.data}
            alt=""
            className="absolute inset-0 block size-full object-cover object-top"
          />
        ) : null
      }
      loading={!ready || shot.isFetching}
      big={big}
      onOpen={open}
    />
  )
}
