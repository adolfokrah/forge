import type { GeneratedMedia } from '@shared/models'
import { groupMedia, usedImage } from '../lib/media'
import { MediaFileView } from './MediaFileView'
import { MediaGrid } from './MediaGrid'
import { MediaSavedRow } from './MediaSavedRow'

/**
 * Media the AI saved during a reply (frame split-chat-media): images it made (one large,
 * several in a numbered grid), images saved into the site as rows, then videos and sounds.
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
  const { made, saved, players } = groupMedia(items)
  const used = usedImage(
    made.map((m) => m.path),
    mentioned
  )
  return (
    <div className="flex flex-none flex-col gap-[10px]">
      {made.length > 1 && <MediaGrid projectId={projectId} images={made} used={used} />}
      {made.length === 1 && <MediaFileView projectId={projectId} media={made[0]} />}
      {saved.length > 0 && (
        <div className="flex flex-col gap-[6px]">
          {saved.map((m, i) => (
            <MediaSavedRow key={`${i}-${m.path}`} projectId={projectId} media={m} />
          ))}
        </div>
      )}
      {players.map((m, i) => (
        <MediaFileView key={`${i}-${m.path}`} projectId={projectId} media={m} />
      ))}
    </div>
  )
}
