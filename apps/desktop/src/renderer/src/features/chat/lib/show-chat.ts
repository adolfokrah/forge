import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/** Opens a project on one of its chats, with the chat panel showing. */
export async function showChat(projectId: string, chatId: string): Promise<void> {
  // The chat is chosen first, so the project opens on it rather than its latest.
  await useChat.getState().openChat(projectId, chatId)
  useProjects.getState().open(projectId)
  const ui = useUi.getState()
  ui.go('project')
  ui.setProjectPage(null)
  if (ui.chatHidden) ui.toggleChat()
}
