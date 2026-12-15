import type { GeneratedMedia } from '@shared/models'
import { useMediaFile } from '../hooks/useMediaFile'
import { MediaAudio } from './MediaAudio'
import { MediaMissing } from './MediaMissing'
import { MediaPicture } from './MediaPicture'
import { MediaVideo } from './MediaVideo'

/** One media file of a reply shown on its own: a large picture, a video or a sound. */
export function MediaFileView({
  projectId,
  media
}: {
  projectId: string
  media: GeneratedMedia
}): React.JSX.Element {
  const { src, missing, onError, open } = useMediaFile(projectId, media.path)
  const name = media.path.split('/').pop() ?? media.path
  if (missing) return <MediaMissing label={`${name} is no longer in the project`} />
  if (media.kind === 'audio') return <MediaAudio src={src} name={name} onError={onError} />
  if (media.kind === 'video') return <MediaVideo src={src} onError={onError} />
  return <MediaPicture src={src} alt={name} fit="cover" onError={onError} onOpen={open} />
}
