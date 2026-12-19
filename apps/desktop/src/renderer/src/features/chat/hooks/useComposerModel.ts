import type { ModelOption } from '@shared/models'
import { useBlocked } from '@renderer/queries/usage'
import { useChatPrefs } from './useChatPrefs'

/** The model this chat's next message uses, and whether its plan is used up. */
export function useComposerModel(projectId: string): {
  model: ModelOption | null
  blocked: boolean
} {
  const { model } = useChatPrefs(projectId)
  const blocked = useBlocked(model)
  return { model, blocked }
}
