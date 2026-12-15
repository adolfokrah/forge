import type { Effort } from '@shared/models'
import type { ChatTarget } from '@shared/ipc-types'
import { useMotionSelection } from '@renderer/stores/motion'
import { useChatTarget, useComposerOptions } from '../composerOptions'

/**
 * How the next message runs: effort, "plan first", which part of the project it's about,
 * and (from Motion) the video open in the editor.
 */
export function useMessageOptions(projectId: string): {
  effort: Effort
  planFirst: boolean
  target: ChatTarget
  motionVideo: string | undefined
} {
  const { effort, planFirst } = useComposerOptions()
  const target = useChatTarget((s) => s.target[projectId] ?? 'site')
  const selected = useMotionSelection((s) => s.selected[projectId])
  const motionVideo = target === 'motion' ? (selected ?? undefined) : undefined
  return { effort, planFirst, target, motionVideo }
}
