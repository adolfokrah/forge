import type { GeneratedMedia } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { MediaTile } from './MediaTile'

/** Images, videos and sounds the AI made in a reply: one large, several numbered in a grid (.gm-*). */
export function GeneratedMediaList({
  projectId,
  items
}: {
  projectId: string
  items: GeneratedMedia[]
}): React.JSX.Element | null {
  if (!items.length) return null
  const images = items.filter((m) => m.kind === 'image')
  const others = items.filter((m) => m.kind !== 'image')
  return (
    <div className="flex flex-none flex-col gap-[10px]">
      {images.length > 0 && (
        <div
          className={cn(
            'grid gap-[6px]',
            images.length >= 4 ? 'grid-cols-4' : images.length > 1 && 'grid-cols-2'
          )}
        >
          {images.map((m, i) => (
            <MediaTile
              key={`${i}-${m.path}`}
              projectId={projectId}
              media={m}
              number={images.length > 1 ? i + 1 : null}
              size={images.length >= 4 ? 'small' : images.length > 1 ? 'medium' : 'large'}
            />
          ))}
        </div>
      )}
      {others.map((m, i) => (
        <MediaTile
          key={`${i}-${m.path}`}
          projectId={projectId}
          media={m}
          number={null}
          size="large"
        />
      ))}
    </div>
  )
}
