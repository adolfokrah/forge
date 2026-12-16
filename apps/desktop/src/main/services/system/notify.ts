import { Notification } from 'electron'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import { getAppSettings } from '../settings/app-settings'

// A desktop notification when a chat finishes its work while the person isn't looking at
// it (Forge is in the background, or another chat or page is open). Clicking one brings
// Forge back on that chat.

/** Which chat a notification is about. */
interface ChatRef {
  projectId: string
  chatId: string
  projectName: string
}

/** Longest summary line shown in a notification. */
const MAX_BODY = 140

/** The chat on screen, as the renderer last said (null: no chat showing). */
let chatOnScreen: string | null = null

/** The renderer tells which chat is on screen whenever that changes. */
export function setChatOnScreen(chatId: string | null): void {
  chatOnScreen = chatId
}

/** The AI finished its reply in a chat. `summary` is its last paragraph. */
export function notifyReplyDone(ref: ChatRef, summary: string): void {
  const win = getMainWindow()
  if (!win) return
  // Looking at that chat right now: they see it finish.
  if (win.isFocused() && chatOnScreen === ref.chatId) return
  if (!getAppSettings().notifyWhenDone || !Notification.isSupported()) return
  const n = new Notification({
    title: `Done in ${ref.projectName}`,
    body: firstLine(summary) || 'Your changes are ready.'
  })
  n.on('click', () => {
    if (win.isDestroyed()) return
    if (win.isMinimized()) win.restore()
    win.show()
    win.focus()
    emit('app:open-chat', { projectId: ref.projectId, chatId: ref.chatId })
  })
  n.show()
}

function firstLine(text: string): string {
  const line =
    text
      .trim()
      .split('\n')
      .find((l) => l.trim()) ?? ''
  const plain = line.replace(/[*_`#>]/g, '').trim()
  return plain.length > MAX_BODY ? `${plain.slice(0, MAX_BODY - 1)}…` : plain
}
