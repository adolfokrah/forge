import type { WebContents } from 'electron'
import type { Rect } from '../preview/inspect'
import { sleep } from './preview-frame'
import { ToolError } from './tool-error'

// Real input into the preview: mouse clicks and keys through the DevTools protocol,
// the way a person's input arrives, with checks that it can only land on the preview.

const attached = new WeakSet<WebContents>()

/** A DevTools protocol command on the Forge window (attached once). */
export function cdp(contents: WebContents, method: string, params: object): Promise<unknown> {
  if (!attached.has(contents)) {
    if (!contents.debugger.isAttached()) contents.debugger.attach('1.3')
    attached.add(contents)
    contents.once('destroyed', () => attached.delete(contents))
  }
  return contents.debugger.sendCommand(method, params)
}

/**
 * The page reports where its elements are, and page code can lie. Input goes to the
 * whole Forge window, so a point outside the preview would land on Forge's own buttons.
 */
export function insidePreview(rect: Rect, x: number, y: number): boolean {
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    x > rect.x &&
    y > rect.y &&
    x < rect.x + rect.width &&
    y < rect.y + rect.height
  )
}

/**
 * Keys and text go to whatever has focus in the Forge window, so it must be the preview.
 * Forge moves focus there itself (from its own page, not the site's), then checks.
 */
export async function assertPreviewFocused(contents: WebContents): Promise<void> {
  const focused = await contents
    .executeJavaScript(
      `(() => { const f = document.querySelector('.preview-stage iframe.site-frame'); if (!f) return false; if (document.activeElement !== f) f.focus(); return document.activeElement === f })()`
    )
    .catch(() => false)
  if (focused !== true)
    throw new ToolError('The preview does not have focus, so Forge did not type there.')
}

/** Mouse click via the DevTools protocol; falls back to Electron's input events. */
export async function mouseClick(contents: WebContents, x: number, y: number): Promise<void> {
  try {
    const send = (type: string, extra: object = {}): Promise<unknown> =>
      cdp(contents, 'Input.dispatchMouseEvent', { type, x, y, ...extra })
    await send('mouseMoved')
    await sleep(80)
    await send('mousePressed', { button: 'left', buttons: 1, clickCount: 1 })
    await send('mouseReleased', { button: 'left', buttons: 0, clickCount: 1 })
  } catch {
    // DevTools may already be attached (Inspect Element open); use plain input events.
    contents.sendInputEvent({ type: 'mouseMove', x, y })
    contents.sendInputEvent({ type: 'mouseDown', x, y, button: 'left', clickCount: 1 })
    contents.sendInputEvent({ type: 'mouseUp', x, y, button: 'left', clickCount: 1 })
  }
}

// key, code and Windows key code, as the DevTools protocol wants them.
export const KEYS: Record<string, { key: string; code: string; vk: number; text?: string }> = {
  Enter: { key: 'Enter', code: 'Enter', vk: 13, text: '\r' },
  Tab: { key: 'Tab', code: 'Tab', vk: 9 },
  Escape: { key: 'Escape', code: 'Escape', vk: 27 },
  Backspace: { key: 'Backspace', code: 'Backspace', vk: 8 },
  Space: { key: ' ', code: 'Space', vk: 32, text: ' ' },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', vk: 40 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', vk: 38 },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', vk: 37 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', vk: 39 }
}
