import type { GeneratedMedia } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useMediaTile } from '../hooks/useMediaTile'

/** One image (click opens it full size), video or sound (plays in place) the AI made. */
export function MediaTile({
  projectId,
  media
}: {
  projectId: string
  media: GeneratedMedia
}): React.JSX.Element {
  const { src, missing, onError, open } = useMediaTile(projectId, media)
  if (missing)
    return (
      <div className="gen-media missing">
        <Icon name="file-media" size={14} />
        {media.path.split('/').pop()} is no longer in the project
      </div>
    )
  if (media.kind === 'audio')
    return (
      <div className="gen-media gen-audio" title={media.path}>
        <span className="gen-audio-name">
          <Icon name="music" size={14} />
          {media.path.split('/').pop()}
        </span>
        <audio src={src} controls preload="metadata" onError={onError} />
      </div>
    )
  if (media.kind === 'video')
    return (
      <div className="gen-media">
        <video src={src} controls preload="metadata" onError={onError} />
      </div>
    )
  return (
    <button type="button" className="gen-media" onClick={open} title={media.path}>
      <img src={src} alt={media.path.split('/').pop()} onError={onError} />
    </button>
  )
}
