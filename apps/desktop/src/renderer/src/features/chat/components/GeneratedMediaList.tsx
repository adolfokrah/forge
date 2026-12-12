import type { GeneratedMedia } from '@shared/models'
import { MediaTile } from './MediaTile'

/** Images and videos the AI made in a reply: one shows large, several in a grid. */
export function GeneratedMediaList({
  projectId,
  items
}: {
  projectId: string
  items: GeneratedMedia[]
}): React.JSX.Element | null {
  if (!items.length) return null
  return (
    <div className={items.length > 1 ? 'gen-media-list grid' : 'gen-media-list'}>
      {items.map((m, i) => (
        <MediaTile key={`${i}-${m.path}`} projectId={projectId} media={m} />
      ))}
    </div>
  )
}
