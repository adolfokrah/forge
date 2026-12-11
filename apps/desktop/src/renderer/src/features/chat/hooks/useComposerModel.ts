import type { ModelOption } from '@shared/models'
import { useCurrentModel } from '@renderer/queries/models'
import { useBlocked } from '@renderer/queries/usage'

/** The model the next message uses, and whether its plan is used up. */
export function useComposerModel(): { model: ModelOption | null; blocked: boolean } {
  const model = useCurrentModel()
  const blocked = useBlocked(model)
  return { model, blocked }
}
