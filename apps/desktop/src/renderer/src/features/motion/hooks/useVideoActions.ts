import { useState } from 'react'
import type { MotionVideo } from '@shared/models'
import { createVideo, deleteVideo, renameVideo, revealVideo } from '@renderer/queries/motion'
import { useMotionSelection } from '@renderer/stores/motion'
import { NEW_VIDEO_NAME } from '../lib/constants'

/** New video, rename, delete and "Show in Finder" for the open video, with their dialogs. */
export function useVideoActions(
  projectId: string,
  current: MotionVideo | null
): {
  newVideo: () => void
  renaming: boolean
  startRename: () => void
  rename: (name: string) => void
  deleting: boolean
  startDelete: () => void
  confirmDelete: () => void
  closeDialogs: () => void
  reveal: () => void
  error: string | null
} {
  const select = useMotionSelection((s) => s.select)
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fail = (e: Error): void => setError(e.message)

  const newVideo = (): void => {
    setError(null)
    createVideo(projectId, NEW_VIDEO_NAME)
      .then((id) => select(projectId, id))
      .catch(fail)
  }
  const rename = (name: string): void => {
    if (!current) return
    setRenaming(false)
    renameVideo(projectId, current.id, name).catch(fail)
  }
  const confirmDelete = (): void => {
    if (!current) return
    setDeleting(false)
    deleteVideo(projectId, current.id)
      .then(() => select(projectId, null))
      .catch(fail)
  }
  return {
    newVideo,
    renaming,
    startRename: () => setRenaming(true),
    rename,
    deleting,
    startDelete: () => setDeleting(true),
    confirmDelete,
    closeDialogs: () => {
      setRenaming(false)
      setDeleting(false)
    },
    reveal: () => current && revealVideo(projectId, current.id),
    error
  }
}
