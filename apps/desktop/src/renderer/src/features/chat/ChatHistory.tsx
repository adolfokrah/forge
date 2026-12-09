import { useEffect, useRef, useState } from 'react'
import type { ChatSummary } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { useChat } from '@renderer/stores/chat'
import { timeAgo } from '@renderer/lib/format'

const NO_CHATS: ChatSummary[] = []

/** History button: past chats in this project, newest first. */
export function ChatHistory({ projectId }: { projectId: string }): React.JSX.Element {
  const chats = useChat((s) => s.chats[projectId] ?? NO_CHATS)
  const current = useChat((s) => s.currentChat[projectId])
  const { openChat, deleteChat } = useChat()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="model-picker" ref={ref}>
      <IconButton
        title="Chat history"
        className={open ? 'on' : ''}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="history" />
      </IconButton>
      {open && (
        <div className="menu history-menu" role="listbox">
          <div className="menu-label">Chats in this project</div>
          {chats.length === 0 && <div className="menu-empty">No chats yet.</div>}
          {chats.map((c) => (
            <div key={c.id} className="history-row">
              <button
                type="button"
                role="option"
                aria-selected={c.id === current}
                className="menu-row"
                onClick={() => {
                  void openChat(projectId, c.id)
                  setOpen(false)
                }}
              >
                <Icon name={c.id === current ? 'comment-discussion' : 'comment'} size={14} />
                <span className="menu-text">
                  {c.title}
                  <small>{timeAgo(c.updatedAt)}</small>
                </span>
              </button>
              <IconButton title="Delete chat" onClick={() => void deleteChat(projectId, c.id)}>
                <Icon name="trash" size={14} />
              </IconButton>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
