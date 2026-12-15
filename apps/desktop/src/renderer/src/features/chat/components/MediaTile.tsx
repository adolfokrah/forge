import { ImageOff, Music } from 'lucide-react'
import type { GeneratedMedia } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useMediaTile } from '../hooks/useMediaTile'

/** One image (click opens it full size), video or sound (plays in place) the AI made. */
export function MediaTile({
  projectId,
  media,
  number,
  size
}: {
  projectId: string
  media: GeneratedMedia
  /** Its number in a grid of several ("1", "2"…), or null. */
  number: number | null
  /** 78px tiles four to a row, 120px two to a row, or one large picture. */
  size: 'small' | 'medium' | 'large'
}): React.JSX.Element {
  const { src, missing, onError, open } = useMediaTile(projectId, media)
  const name = media.path.split('/').pop()
  if (missing)
    return (
      <div className="flex items-center gap-[8px] rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[13px] text-text-faint">
        <ImageOff className="size-[14px] flex-none" />
        {name} is no longer in the project
      </div>
    )
  if (media.kind === 'audio')
    return (
      <div
        className="flex items-center gap-[10px] rounded-[12px] border border-line bg-ink-2 px-[12px] py-[10px]"
        title={media.path}
      >
        <span className="grid size-8 flex-none place-items-center rounded-full bg-paper text-ink">
          <Music className="size-[13px]" />
        </span>
        <span className="min-w-0 flex-none text-[13px]">{name}</span>
        <audio
          src={src}
          controls
          preload="metadata"
          onError={onError}
          className="h-8 min-w-0 flex-1"
        />
      </div>
    )
  if (media.kind === 'video')
    return (
      <div className="overflow-hidden rounded-[12px] border border-line bg-ink">
        <video
          src={src}
          controls
          preload="metadata"
          onError={onError}
          className="block max-h-[320px] w-full"
        />
      </div>
    )
  return (
    <Button
      variant="ghost"
      onClick={open}
      title={media.path}
      className="relative block h-auto overflow-hidden rounded-[10px] border border-line p-0 hover:bg-transparent"
    >
      <img
        src={src}
        alt={name}
        onError={onError}
        className={cn(
          'block w-full object-cover',
          size === 'small' && 'h-[78px]',
          size === 'medium' && 'h-[120px]',
          size === 'large' && 'h-[210px] rounded-[12px]'
        )}
      />
      {number !== null && (
        <span className="absolute bottom-[7px] left-[7px] rounded-full border border-line bg-ink px-[7px] py-[2px] text-[11.5px] text-paper">
          {number}
        </span>
      )}
    </Button>
  )
}
