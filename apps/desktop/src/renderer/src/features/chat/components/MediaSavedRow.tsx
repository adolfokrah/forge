import { DownloadSimple as Download } from '@phosphor-icons/react'
import type { GeneratedMedia } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { useMediaFile } from '../hooks/useMediaFile'
import { MediaMissing } from './MediaMissing'

/** An image saved into the site, often downloaded (.dlrow): a thumbnail, where it went, and open. */
export function MediaSavedRow({
  projectId,
  media
}: {
  projectId: string
  media: GeneratedMedia
}): React.JSX.Element {
  const { src, missing, onError, open } = useMediaFile(projectId, media.path)
  if (missing) return <MediaMissing label={`${media.path} is no longer in the project`} />
  return (
    <Button
      variant="ghost"
      onClick={open}
      title={`Open ${media.path}`}
      className="h-auto w-full justify-start gap-[10px] rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[13px] font-normal text-paper hover:bg-ink-3"
    >
      <img
        src={src}
        alt=""
        onError={onError}
        className="size-[30px] flex-none rounded-[6px] object-cover"
      />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate">{media.path}</span>
        <small className="block truncate font-mono text-[11.5px] text-text-faint">
          Saved in the project
        </small>
      </span>
      <Download className="size-[14px] text-text-faint" />
    </Button>
  )
}
