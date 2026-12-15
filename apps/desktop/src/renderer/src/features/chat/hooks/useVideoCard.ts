import { useMotionVideos, useVideoPoster } from '@renderer/queries/motion'
import { useMotionSelection } from '@renderer/stores/motion'
import { useUi } from '@renderer/stores/ui'

/** A video card's still and name, and opening the video in Motion. */
export function useVideoCard({
  projectId,
  id,
  ready
}: {
  projectId: string
  id: string
  /** The reply is finished, so the video is too. */
  ready: boolean
}): {
  poster: string | null | undefined
  loading: boolean
  name: string
  open: () => void
} {
  const poster = useVideoPoster(projectId, id, ready)
  const videos = useMotionVideos(projectId, ready)
  const select = useMotionSelection((s) => s.select)
  const showTab = useUi((s) => s.showTab)
  return {
    poster: poster.data,
    loading: !ready || poster.isFetching,
    name: videos?.find((v) => v.id === id)?.name ?? id,
    open: () => {
      select(projectId, id)
      showTab('motion')
    }
  }
}
