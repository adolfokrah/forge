import type { Effort } from '@shared/models'
import { useChatTarget, useComposerOptions } from '../composerOptions'

/** How the next message runs: effort, "plan first", and which part of the project it's about. */
export function useMessageOptions(projectId: string): {
  effort: Effort
  planFirst: boolean
  target: 'site' | 'artifacts'
} {
  const { effort, planFirst } = useComposerOptions()
  const target = useChatTarget((s) => s.target[projectId] ?? 'site')
  return { effort, planFirst, target }
}
