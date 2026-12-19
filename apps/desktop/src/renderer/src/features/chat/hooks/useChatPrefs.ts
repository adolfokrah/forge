import type { ChatPrefs, Effort, ModelOption, PermissionLevel } from '@shared/models'
import { setChatList, useChatList } from '@renderer/queries/chats'
import { useModelOptions } from '@renderer/queries/models'
import { useProjectPermissions } from '@renderer/queries/settings'
import { currentModel, useModels } from '@renderer/stores/models'
import { useChat } from '@renderer/stores/chat'
import { useComposerOptions } from '../composerOptions'

export interface ChatPrefsState {
  /** The open chat ('' before one is open). */
  chatId: string
  /** The model the open chat's next message uses. */
  model: ModelOption | null
  effort: Effort
  /** How much the AI asks in this chat; null while it loads. */
  permissions: PermissionLevel | null
  /** Changes this chat's choices; they also become what the next new chat starts with. */
  set: (patch: ChatPrefs) => void
  /** Saves the choices in use on the chat, so later defaults never change it (older chats). */
  keep: () => void
}

/**
 * The open chat's own model, thinking level and permission level. Each chat keeps its own,
 * so two chats can run different models; a chat without one follows the last picked.
 */
export function useChatPrefs(projectId: string): ChatPrefsState {
  const chatId = useChat((s) => s.currentChat[projectId] ?? '')
  const prefs = useChatList(projectId).find((c) => c.id === chatId)?.prefs ?? {}
  const { options } = useModelOptions()
  const { selectedId, select } = useModels()
  const { effort: lastEffort, setEffort } = useComposerOptions()
  const { level, setLevel } = useProjectPermissions(projectId)

  const model = currentModel(options, prefs.model ?? selectedId)
  const effort = prefs.effort ?? lastEffort
  const permissions = prefs.permissions ?? level

  const save = (patch: ChatPrefs): void => {
    const id = useChat.getState().currentChat[projectId]
    if (!id) return
    setChatList(projectId, (list) =>
      list.map((c) => (c.id === id ? { ...c, prefs: { ...c.prefs, ...patch } } : c))
    )
    void window.forge.chats.setPrefs(projectId, id, patch)
  }

  return {
    chatId,
    model,
    effort,
    permissions,
    set: (patch) => {
      if (patch.model) select(patch.model)
      if (patch.effort) setEffort(patch.effort)
      if (patch.permissions) setLevel(patch.permissions)
      save(patch)
    },
    keep: () => {
      const missing: ChatPrefs = {}
      if (!prefs.model && model) missing.model = model.id
      if (!prefs.effort) missing.effort = effort
      if (!prefs.permissions && permissions) missing.permissions = permissions
      if (Object.keys(missing).length) save(missing)
    }
  }
}
