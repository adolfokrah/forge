import { useState } from 'react'
import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { useChat } from '@renderer/stores/chat'
import { askedBefore, replyAgo, replyText } from '../lib/reply'
import { useChatPrefs } from './useChatPrefs'

/** The row under a finished reply: copy its words, ask again, and when it finished. */
export function useReplyActions(
  projectId: string,
  msg: AssistantMessage,
  index: number
): {
  copy: () => void
  copied: boolean
  retry: () => void
  canRetry: boolean
  ago: string | null
} {
  const [copied, setCopied] = useState(false)
  const { model, effort } = useChatPrefs(projectId)
  const busy = useChat((s) => {
    const list = s.messages[s.currentChat[projectId] ?? '']
    const last = list?.[list.length - 1]
    return last?.role === 'assistant' && last.status === 'working'
  })
  const asked = useChat((s) => askedBefore(s.messages[s.currentChat[projectId] ?? ''] ?? [], index))
  const text = replyText(msg.parts)
  return {
    copy: () => {
      void navigator.clipboard.writeText(text).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
    },
    copied,
    // Asks the same thing again with this chat's model (what was attached isn't kept).
    retry: () => {
      if (asked && model)
        void useChat.getState().send(projectId, asked, model.id, undefined, { effort })
    },
    canRetry: !!asked && !!model && !busy,
    ago: msg.finishedAt ? replyAgo(msg.finishedAt) : null
  }
}
