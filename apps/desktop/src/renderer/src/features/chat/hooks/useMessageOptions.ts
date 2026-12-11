import type { Effort } from '@shared/models'
import { useChatTarget, useComposerOptions } from '../composerOptions'

/** How the next message runs: effort, "plan first", and which part of the project it's about. */
export function useMessageOptions(projectId: string): {
  effort: Effort
  planFirst: boolean
  setEffort: (e: Effort) => void
  setPlanFirst: (on: boolean) => void
  target: 'site' | 'artifacts'
} {
  const { effort, planFirst, setEffort, setPlanFirst } = useComposerOptions()
  const target = useChatTarget((s) => s.target[projectId] ?? 'site')
  return { effort, planFirst, setEffort, setPlanFirst, target }
}
