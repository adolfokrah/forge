import { WebContentsView } from 'electron'
import { emit } from '../../lib/events'
import { getMainWindow } from '../../lib/main-window'
import type { Rect } from './rect'
import {
  pickBarAction,
  pickBarBounds,
  pickBarHtml,
  pickBarNote,
  type PickNote
} from './pick-bar-page'

// Select's bar floating over the live preview: a small view of its own, laid above the
// preview's view (nothing of Forge's page can be). Its buttons tell the renderer, which
// runs Select as before (preview:pick-bar-action).

let bar: WebContentsView | null = null
let dark: boolean | null = null
/** Answers the note row waiting for the person (null: none is open). */
let settleNote: ((note: PickNote) => void) | null = null
/** What the renderer last said: shown while Select runs, with its count. */
let want = { visible: false, text: '', count: 0, dark: true }

function create(): WebContentsView | null {
  const win = getMainWindow()
  if (!win) return null
  const v = new WebContentsView({
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false }
  })
  v.setBackgroundColor('#00000000')
  v.setVisible(false)
  // Added last: on top of the preview.
  win.contentView.addChildView(v)
  v.webContents.on('console-message', (e) => {
    const action = pickBarAction(e.message)
    if (action) emit('preview:pick-bar-action', { action })
    const note = pickBarNote(e.message)
    if (note && settleNote) settleNote(note)
  })
  // Its own page only.
  v.webContents.on('will-navigate', (e) => e.preventDefault())
  v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.on('closed', () => {
    bar = null
  })
  return v
}

/** Select started, stopped or its count changed (from the renderer). */
export function setPickBarState(s: typeof want): void {
  want = s
}

/**
 * Puts the bar over the preview's box (window pixels), or hides it: while Select isn't
 * running, or the preview isn't on screen (`preview` null). Called on every change of
 * either, so the bar follows the preview as it moves and resizes.
 */
export async function placePickBar(preview: Rect | null): Promise<void> {
  const s = want
  if (!s.visible || !preview) {
    bar?.setVisible(false)
    return
  }
  bar ??= create()
  if (!bar) return
  // Always above the preview, even if that view came later.
  getMainWindow()?.contentView.addChildView(bar)
  if (dark !== s.dark) {
    dark = s.dark
    await bar.webContents.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(pickBarHtml(s.dark))}`
    )
  }
  bar.setBounds(pickBarBounds(preview))
  await bar.webContents
    .executeJavaScript(`window.setBar(${JSON.stringify(s.text)}, ${Number(s.count) || 0})`)
    .catch(() => undefined)
  bar.setVisible(true)
}

/**
 * Asks for a note in the bar's own page, which the site being annotated can't see into, and
 * resolves with what the person did (saved text, cancelled, or removed the element).
 */
export async function askPickNote(
  label: string,
  text: string,
  canRemove: boolean
): Promise<PickNote> {
  cancelPickNote()
  if (!bar) return { action: 'cancel', text: '' }
  const view = bar
  const answer = new Promise<PickNote>((resolve) => {
    settleNote = (note) => {
      settleNote = null
      resolve(note)
    }
  })
  await view.webContents
    .executeJavaScript(
      `window.askNote(${JSON.stringify(label)}, ${JSON.stringify(text)}, ${canRemove})`
    )
    .catch(() => undefined)
  view.webContents.focus()
  const note = await answer
  await view.webContents.executeJavaScript('window.endNote()').catch(() => undefined)
  return note
}

/** Closes the note row without saving, when Select stops or is cleared while it is open. */
export function cancelPickNote(): void {
  settleNote?.({ action: 'cancel', text: '' })
}
