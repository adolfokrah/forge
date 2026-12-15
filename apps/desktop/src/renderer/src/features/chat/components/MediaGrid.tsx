import type { GeneratedMedia } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { MediaGridTile } from './MediaGridTile'

/** Several images the AI made, numbered in a grid (.gm-grid): four to a row, or two when fewer. */
export function MediaGrid({
  projectId,
  images,
  used
}: {
  projectId: string
  images: GeneratedMedia[]
  /** The one the reply says it used, if it says. */
  used: string | null
}): React.JSX.Element {
  const small = images.length >= 4
  return (
    <div className={cn('grid gap-[6px]', small ? 'grid-cols-4' : 'grid-cols-2')}>
      {images.map((m, i) => (
        <MediaGridTile
          key={`${i}-${m.path}`}
          projectId={projectId}
          media={m}
          number={i + 1}
          used={m.path === used}
          small={small}
          gallery={images.map((x) => x.path)}
        />
      ))}
    </div>
  )
}
