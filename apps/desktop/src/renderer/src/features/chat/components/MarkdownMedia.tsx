import { useMarkdownMedia } from '../hooks/useMarkdownMedia'
import { MediaAudio } from './MediaAudio'
import { MediaMissing } from './MediaMissing'
import { MediaPicture } from './MediaPicture'
import { MediaVideo } from './MediaVideo'

/** An image, video or sound the AI put in its reply with markdown (`![alt](path or link)`). */
export function MarkdownMedia({
  projectId,
  src,
  alt
}: {
  projectId: string | undefined
  src: string
  alt: string
}): React.JSX.Element | null {
  const { url, name, kind, missing, onError, open } = useMarkdownMedia(projectId, src, alt)
  // A bare made-up name (an image model's "image_0.png") was never a file: its picture,
  // if it made one, shows with the reply's other media.
  if (missing && !src.includes('/')) return null
  if (missing) return <MediaMissing label={`${alt || 'This image'} can't be shown`} />
  if (kind === 'embed')
    return (
      <span className="block overflow-hidden rounded-[12px] border border-line bg-ink">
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
  if (kind === 'audio') return <MediaAudio src={url} name={name} onError={onError} />
  if (kind === 'video') return <MediaVideo src={url} onError={onError} />
  return <MediaPicture src={url} alt={alt} fit="natural" onError={onError} onOpen={open} />
}
