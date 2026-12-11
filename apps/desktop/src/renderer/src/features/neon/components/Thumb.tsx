import type { StorageFile } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useFileThumb } from '../hooks/useFileThumb'

/** An image's thumbnail, cached per file version; other files show an icon. */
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
  return data ? (
    <img className="files-thumb" src={data} alt="" />
  ) : (
    <Icon name={file.image ? 'file-media' : 'file'} />
  )
}
