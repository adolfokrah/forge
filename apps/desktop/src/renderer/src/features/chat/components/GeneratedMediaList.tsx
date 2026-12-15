import type { GeneratedMedia } from '@shared/models'
import { groupMedia, imageLayout, usedImage } from '../lib/media'
import { MediaFileView } from './MediaFileView'
import { MediaGrid } from './MediaGrid'
import { MediaSavedRow } from './MediaSavedRow'

/**
 * Media the AI saved during a reply (frame split-chat-media): its images (a numbered
 * grid, one large picture, or a saved-file row), then its videos and sounds.
 */
export function GeneratedMediaList({
  projectId,
  items,
  mentioned
}: {
  projectId: string
  items: GeneratedMedia[]
  /** Files the reply's text names, for the "used" marker. */
  mentioned: Set<string>
}): React.JSX.Element | null {
  if (!items.length) return null
  const { images, players } = groupMedia(items)
  const layout = imageLayout(images)
  return (
    <div className="flex flex-none flex-col gap-[10px]">
      {layout === 'grid' && (
        <MediaGrid
          projectId={projectId}
          images={images}
          used={usedImage(
            images.map((m) => m.path),
            mentioned
          )}
        />
      )}
      {layout === 'picture' && <MediaFileView projectId={projectId} media={images[0]} />}
      {layout === 'row' && <MediaSavedRow projectId={projectId} media={images[0]} />}
      {players.map((m, i) => (
        <MediaFileView key={`${i}-${m.path}`} projectId={projectId} media={m} />
      ))}
    </div>
  )
}
