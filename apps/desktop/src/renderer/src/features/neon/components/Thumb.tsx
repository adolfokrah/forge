import type { StorageFile } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useFileThumb } from '../hooks/useFileThumb'

/** A file's 26px tile: the image's thumbnail (cached per file version), else an icon. */
export function Thumb({
  projectId,
  bucket,
  file
}: {
  projectId: string
  bucket: string
  file: StorageFile
}): React.JSX.Element {
  const { data } = useFileThumb(projectId, bucket, file)
  return (
    <span className="grid size-[26px] flex-none place-items-center overflow-hidden rounded-[5px] border border-line bg-ink-3 text-text-faint">
      {data ? (
        <img className="size-full object-cover" src={data} alt="" />
      ) : (
        <Icon name={file.image ? 'file-media' : 'file'} className="size-[13px]" />
      )}
    </span>
  )
}
