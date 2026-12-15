import { ImageOff } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { useMarkdownMedia } from '../hooks/useMarkdownMedia'

const FRAME = 'my-[6px] block max-w-[420px] overflow-hidden rounded-[12px] border border-line'

/** An image or video the AI put in its reply with markdown (`![alt](path or link)`). */
export function MarkdownMedia({
  projectId,
  src,
  alt
}: {
  projectId: string | undefined
  src: string
  alt: string
}): React.JSX.Element {
  const { url, kind, missing, onError, open } = useMarkdownMedia(projectId, src)
  if (missing)
    return (
      <span className="inline-flex items-center gap-[6px] text-[12px] text-text-faint">
        <ImageOff className="size-[14px]" />
        {alt || 'This image'} can&apos;t be shown
      </span>
    )
  if (kind === 'embed')
    return (
      <span className={FRAME}>
        <iframe
          src={url}
          title={alt || 'Video'}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="block aspect-video w-full border-0"
        />
      </span>
    )
  if (kind === 'audio')
    return (
      <span className="my-[6px] block">
        <audio src={url} controls preload="metadata" onError={onError} className="w-full" />
      </span>
    )
  if (kind === 'video')
    return (
      <span className={FRAME}>
        <video src={url} controls preload="metadata" onError={onError} className="block w-full" />
      </span>
    )
  return open ? (
    <Button
      variant="ghost"
      className={`${FRAME} h-auto w-full p-0 hover:bg-transparent`}
      onClick={open}
      title={alt}
    >
      <img src={url} alt={alt} onError={onError} className="block h-auto w-full" />
    </Button>
  ) : (
    <img src={url} alt={alt} onError={onError} className={FRAME} />
  )
}
