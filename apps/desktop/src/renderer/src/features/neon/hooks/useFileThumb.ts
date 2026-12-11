import type { StorageFile } from '@shared/models'
import { useStorageThumbnail } from '@renderer/queries/neon'

/** An image's thumbnail, cached per file version. */
export function useFileThumb(
  projectId: string,
  bucket: string,
  file: StorageFile
): { data: string | null | undefined } {
  const { data } = useStorageThumbnail(projectId, bucket, file)
  return { data }
}
