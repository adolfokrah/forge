import { useChatHeader } from '../hooks/useChatHeader'
import { ChatHeaderView } from './ChatHeaderView'

/** The chat column's top row: the chat's title, its menu, full width, and hiding the chat. */
export function ChatHeader({ projectId }: { projectId: string }): React.JSX.Element {
  return <ChatHeaderView {...useChatHeader(projectId)} />
}
