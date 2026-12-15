import { ImageBroken as ImageOff } from '@phosphor-icons/react'
import type { GeneratedMedia } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useMediaFile } from '../hooks/useMediaFile'

/** One numbered image in a grid (.gm-grid .t), white-edged and marked "used" when the reply used it. */
export function MediaGridTile({
  projectId,
  media,
  number,
  used,
  small,
  gallery
}: {
  projectId: string
  media: GeneratedMedia
  number: number
  used: boolean
  /** 78px tiles four to a row; otherwise 120px two to a row. */
  small: boolean
  /** Every image in the grid, so the viewer can step between them. */
  gallery: string[]
}): React.JSX.Element {
  const { src, missing, onError, open } = useMediaFile(projectId, media.path, gallery)
  const height = small ? 'h-[78px]' : 'h-[120px]'
  return (
    <Button
      variant="ghost"
      onClick={open}
      disabled={missing}
      title={missing ? `${media.path} is no longer in the project` : media.path}
      className={cn(
        'relative block h-auto overflow-hidden rounded-[10px] border border-line p-0 hover:bg-transparent disabled:opacity-100',
        used && 'outline-2 outline-offset-1 outline-paper'
      )}
    >
      {missing ? (
        <span className={cn('grid w-full place-items-center bg-ink-2 text-text-faint', height)}>
          <ImageOff className="size-[14px]" />
        </span>
      ) : (
        <img
          src={src}
          alt={media.path.split('/').pop()}
          onError={onError}
          className={cn('block w-full object-cover', height)}
        />
      )}
      <Badge className="absolute bottom-[7px] left-[7px] border-line bg-ink px-[7px] py-[2px] font-normal text-paper">
        {used ? `${number} · used` : number}
      </Badge>
    </Button>
  )
}
