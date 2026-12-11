import { getProject } from '../projects/store'
import { removeAttachmentFiles } from './attachments'
import { deleteChat } from './store'

/** Deletes a chat and the attachment files saved for it. */
export async function deleteChatAndFiles(projectId: string, chatId: string): Promise<void> {
  const project = await getProject(projectId)
  await removeAttachmentFiles(project.path, chatId)
  deleteChat(projectId, chatId)
}
