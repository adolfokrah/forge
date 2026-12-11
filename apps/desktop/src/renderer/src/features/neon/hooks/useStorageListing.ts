import { useState } from 'react'
import type { StorageFile, StorageStatus } from '@shared/models'
import { useStorageFiles, useStorageStatus } from '@renderer/queries/neon'

/** The site's Neon storage: its status, the chosen bucket and that bucket's files. */
export function useStorageListing(
  projectId: string,
  query: string
): {
  statusQ: ReturnType<typeof useStorageStatus>
  status: StorageStatus | undefined
  bucket: string | null
  setChosen: (name: string) => void
  filesQ: ReturnType<typeof useStorageFiles>
  files: StorageFile[] | null
} {
  const [chosen, setChosen] = useState<string | null>(null)
  // Cached per project and bucket, so coming back shows the last listing at once while it
  // refreshes. The AI may add or remove files: it refreshes after each reply (useNeonRefresh).
  const statusQ = useStorageStatus(projectId)
  const status: StorageStatus | undefined = statusQ.data
  const buckets = status?.state === 'ready' ? status.buckets : []
  const bucket = (buckets.find((b) => b.name === chosen) ?? buckets[0])?.name ?? null
  const filesQ = useStorageFiles(projectId, bucket, query)
  const files: StorageFile[] | null = filesQ.data?.pages.flatMap((p) => p.files) ?? null
  return { statusQ, status, bucket, setChosen, filesQ, files }
}
