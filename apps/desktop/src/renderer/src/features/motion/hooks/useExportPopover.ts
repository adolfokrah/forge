import { useState } from 'react'
import type { ExportQuality, MotionExport } from '@shared/models'
import { exportVideo, revealVideo, useMotionVideos, useVideoPoster } from '@renderer/queries/motion'
import { useMotionExports, useMotionSelection } from '@renderer/stores/motion'

/**
 * The Export popover: which quality, starting the export, its progress (from the store that
 * MotionView keeps up to date) and the finished file.
 */
export function useExportPopover(projectId: string): {
  open: boolean
  setOpen: (open: boolean) => void
  quality: ExportQuality
  setQuality: (q: ExportQuality) => void
  videoName: string | null
  status: MotionExport | null
  poster: string | null | undefined
  start: () => void
  reveal: () => void
  again: () => void
} {
  const [open, setOpen] = useState(false)
  const [quality, setQuality] = useState<ExportQuality>('delivery')
  const selected = useMotionSelection((s) => s.selected[projectId] ?? null)
  const videos = useMotionVideos(projectId, true)
  const all = useMotionExports((s) => s.exports[projectId] ?? null)
  const setExport = useMotionExports((s) => s.setExport)
  const status = all && all.videoId === selected ? all : null
  const poster = useVideoPoster(projectId, selected ?? '', open && !!selected).data
  return {
    open,
    setOpen,
    quality,
    setQuality,
    videoName: videos?.find((v) => v.id === selected)?.name ?? null,
    status,
    poster,
    start: () => {
      if (!selected) return
      setExport(projectId, { videoId: selected, state: 'running', percent: 0 })
      exportVideo(projectId, selected, quality).catch((e: Error) =>
        setExport(projectId, { videoId: selected, state: 'failed', error: e.message })
      )
    },
    reveal: () => {
      if (status?.state === 'done' && selected)
        revealVideo(projectId, selected, status.file.split('/').pop())
    },
    again: () => setExport(projectId, null)
  }
}
