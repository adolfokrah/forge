import type { ChatPrefs, PermissionLevel } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { permissionsKey } from '@renderer/queries/settings'
import { useModels } from '@renderer/stores/models'
import { useComposerOptions } from '../composerOptions'

/** What a new chat starts with: the model, thinking level and permission level picked last. */
export function newChatPrefs(projectId: string): ChatPrefs {
  const model = useModels.getState().selectedId ?? undefined
  const { effort } = useComposerOptions.getState()
  const permissions =
    queryClient.getQueryData<PermissionLevel>(permissionsKey(projectId)) ?? undefined
  return { model, effort, permissions }
}
