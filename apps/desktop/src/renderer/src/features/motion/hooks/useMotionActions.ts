import { createVideo } from '@renderer/queries/motion'
import { useMotionSelection } from '@renderer/stores/motion'
import { NEW_VIDEO_NAME } from '../lib/constants'

/** The Motion tab row's New video: starts an empty video and opens it. */
export function useMotionActions(projectId: string): { newVideo: () => void } {
  const select = useMotionSelection((s) => s.select)
  return {
    newVideo: () => {
      void createVideo(projectId, NEW_VIDEO_NAME).then((id) => select(projectId, id))
    }
  }
}
