import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'

/** One large picture (.gm-one): 210px tall, or its own height in a reply's text. Click opens it full size. */
export function MediaPicture({
  src,
  alt,
  fit,
  onError,
  onOpen
}: {
  src: string
  alt: string
  /** `cover` fills the frame's 210px; `natural` keeps the picture's own shape. */
  fit: 'cover' | 'natural'
  onError: () => void
  /** Opens it in the computer's viewer; null when it can't be opened (a web picture). */
  onOpen: (() => void) | null
}): React.JSX.Element {
  const img = (
    <img
      src={src}
      alt={alt}
      onError={onError}
      className={cn('block w-full', fit === 'cover' ? 'h-[210px] object-cover' : 'h-auto')}
    />
  )
  const frame = 'relative block w-full overflow-hidden rounded-[12px] border border-line'
  return onOpen ? (
    <Button
      variant="ghost"
      title={alt}
      onClick={onOpen}
      className={cn(frame, 'h-auto p-0 hover:bg-transparent')}
    >
      {img}
    </Button>
  ) : (
    <span className={frame}>{img}</span>
  )
}
