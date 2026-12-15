import { useEffect, useRef } from 'react'
import type { MotionVideo } from '@shared/models'
import { useMotionVideos } from '@renderer/queries/motion'
import { useMotionSelection } from '@renderer/stores/motion'
import { pickVideo } from '../lib/pick-video'

/** The project's videos and the one open in the editor (a video the AI just made opens itself). */
export function useMotionVideoList(
  projectId: string,
  ready: boolean
): {
  videos: MotionVideo[] | null
  current: MotionVideo | null
  select: (id: string) => void
} {
  const videos = useMotionVideos(projectId, ready)
  const selected = useMotionSelection((s) => s.selected[projectId])
  const setSelected = useMotionSelection((s) => s.select)
  const known = useRef<Set<string> | null>(null)

  useEffect(() => {
    if (!videos) return
    const next = pickVideo({ videos, selected, known: known.current })
    known.current = new Set(videos.map((v) => v.id))
    if (next !== (selected ?? null)) setSelected(projectId, next)
  }, [videos, selected, projectId, setSelected])

  const current = videos?.find((v) => v.id === selected) ?? null
  return { videos, current, select: (id) => setSelected(projectId, id) }
}
