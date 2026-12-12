import { Icon } from '@renderer/components/ui/Icon'
import { useMarkdownMedia } from '../hooks/useMarkdownMedia'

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
      <span className="gen-media missing">
        <Icon name="file-media" size={14} />
        {alt || 'This image'} can&apos;t be shown
      </span>
    )
  if (kind === 'embed')
    return (
      <span className="gen-media md-media md-embed">
        <iframe
          src={url}
          title={alt || 'Video'}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </span>
    )
  if (kind === 'audio')
    return (
      <span className="gen-media md-media gen-audio">
        <audio src={url} controls preload="metadata" onError={onError} />
      </span>
    )
  if (kind === 'video')
    return (
      <span className="gen-media md-media">
        <video src={url} controls preload="metadata" onError={onError} />
      </span>
    )
  return open ? (
    <button type="button" className="gen-media md-media" onClick={open} title={alt}>
      <img src={url} alt={alt} onError={onError} />
    </button>
  ) : (
    <img src={url} alt={alt} onError={onError} className="md-media" />
  )
}
