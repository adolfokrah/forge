import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  downloadStorageFile,
  removeStorageFile,
  setUpStorage,
  switchToCurrentNeonProject,
  uploadStorageFile
} from '@renderer/queries/neon'

/** What the person can do in Storage: set it up, upload, download and delete files. */
export function useStorageActions(
  projectId: string,
  bucket: string | null
): {
  confirm: string | null
  setConfirm: (key: string | null) => void
  busy: string | null
  failed: string | null
  setUp: () => void
  rebind: () => void
  rebinding: boolean
  remove: (key: string) => void
  upload: (list: FileList | File[]) => void
  download: (key: string) => void
  refresh: () => void
} {
  const client = useQueryClient()
  const [confirm, setConfirm] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const statusKey = ['neon', 'storage', projectId, 'status']
  const filesKey = ['neon', 'storage', projectId, 'files', bucket]

  const setUpM = useMutation({
    mutationFn: () => setUpStorage(projectId),
    onMutate: () => setBusy('Setting up file storage…'),
    onSettled: () => setBusy(null),
    onError: (e) => setFailed(e.message),
    onSuccess: (next) => {
      setFailed(null)
      client.setQueryData(statusKey, next)
      void client.invalidateQueries({ queryKey: ['neon', 'storage', projectId] })
    }
  })

  const uploadM = useMutation({
    mutationFn: async (all: File[]) => {
      for (const [i, f] of all.entries()) {
        setBusy(all.length > 1 ? `Uploading ${i + 1} of ${all.length}…` : `Uploading ${f.name}…`)
        const data = new Uint8Array(await f.arrayBuffer())
        await uploadStorageFile(projectId, bucket!, { name: f.name, type: f.type, data })
      }
    },
    onSettled: () => {
      setBusy(null)
      void client.invalidateQueries({ queryKey: filesKey })
    },
    onError: (e) => setFailed(e.message),
    onSuccess: () => setFailed(null)
  })

  // The person agrees to use the Neon project the site's database now points at.
  const rebindM = useMutation({
    mutationFn: () => switchToCurrentNeonProject(projectId),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: ['neon'] })
    }
  })

  const removeM = useMutation({
    mutationFn: (key: string) => removeStorageFile(projectId, bucket!, key),
    onMutate: () => setConfirm(null),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: filesKey })
    }
  })

  const upload = (list: FileList | File[]): void => {
    if (bucket) uploadM.mutate([...list])
  }

  const download = (key: string): void => {
    if (bucket)
      void downloadStorageFile(projectId, bucket, key).then((r) => {
        if (!r.success) setFailed(r.error.message)
      })
  }

  return {
    confirm,
    setConfirm,
    busy,
    failed,
    setUp: () => setUpM.mutate(),
    rebind: () => rebindM.mutate(),
    rebinding: rebindM.isPending,
    remove: (key) => removeM.mutate(key),
    upload,
    download,
    refresh: () => void client.invalidateQueries({ queryKey: ['neon', 'storage', projectId] })
  }
}
