import type { WebContents, WebFrameMain } from 'electron'
import { getMainWindow } from '../../lib/main-window'
import { emit } from '../../lib/events'
import { previewStatus } from '../preview/dev-server'
import { previewFrame, type Rect } from '../preview/inspect'
import * as page from './page-scripts'

// The AI's hands and eyes in the live preview: it looks at the page, clicks,
// types and moves between pages, and the person watches it happen in Forge.
// Only the project's own preview is reachable; other sites are refused.

export type ToolResult = { text: string; image?: { data: string; mimeType: string } }

export class ToolError extends Error {}

interface Look {
  path: string
  title: string
  scrollY: number
  pageHeight: number
  viewport: { width: number; height: number }
  items: {
    ref: number
    role: string
    name: string
    href: string | null
    value: string | null
    checked: boolean | null
    disabled: boolean
    where: 'above' | 'visible' | 'below'
  }[]
  text: string
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/* ---------- finding the preview ---------- */

function appContents(): WebContents {
  const win = getMainWindow()
  if (!win) throw new ToolError('Forge has no open window.')
  return win.webContents
}

function previewUrl(projectId: string): string {
  const status = previewStatus(projectId)
  if (status.state !== 'running')
    throw new ToolError(
      status.state === 'failed'
        ? `The preview is not running: ${status.message}`
        : 'The preview is not running yet. Wait for it to start, then try again.'
    )
  return status.url
}

/** The preview iframe, after asking Forge to show it (it may be on another tab). */
async function frameFor(
  projectId: string
): Promise<{ contents: WebContents; frame: WebFrameMain; rect: Rect }> {
  const url = previewUrl(projectId)
  const contents = appContents()
  emit('preview:control', { projectId, action: 'show' })
  for (let i = 0; i < 20; i++) {
    const frame = previewFrame(contents, url)
    const rect = (await contents
      .executeJavaScript(
        `(() => { const f = document.querySelector('.preview-stage iframe.site-frame'); if (!f || !f.offsetParent) return null; const r = f.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) } })()`
      )
      .catch(() => null)) as Rect | null
    if (frame && rect && rect.width > 0) return { contents, frame, rect }
    await sleep(150)
  }
  throw new ToolError(
    'The preview is not on screen. The person may have left this project; ask them to open its Preview tab.'
  )
}

async function run<T>(frame: WebFrameMain, script: string): Promise<T> {
  try {
    return (await frame.executeJavaScript(script, true)) as T
  } catch (e) {
    throw new ToolError(`The page did not respond: ${(e as Error).message}`)
  }
}

/** Waits for a page change (if any) to finish loading, then says where we are. */
async function settle(
  projectId: string,
  before?: string
): Promise<{ path: string; title: string }> {
  const url = previewUrl(projectId)
  const contents = appContents()
  let last = { path: '', title: '' }
  for (let i = 0; i < 40; i++) {
    await sleep(i === 0 ? 350 : 200)
    const frame = previewFrame(contents, url)
    if (!frame) continue
    const s = (await frame.executeJavaScript(page.READY).catch(() => null)) as {
      path: string
      title: string
      ready: string
    } | null
    if (s && s.ready === 'complete') {
      last = s
      if (before === undefined || i > 2 || s.path !== before) return s
    }
  }
  return last
}

/* ---------- console messages from the preview ---------- */

const consoleLogs = new Map<string, string[]>()
const watching = new WeakSet<WebContents>()

function watchConsole(contents: WebContents): void {
  if (watching.has(contents)) return
  watching.add(contents)
  contents.on('console-message', (e) => {
    const origin = e.frame?.url ? new URL(e.frame.url).origin : null
    if (!origin || !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return
    if (e.level !== 'error' && e.level !== 'warning') return
    // Some dev servers echo browser errors back as "[Server] …" lines, forever; skip echoes.
    if (e.message.includes('[Server]')) return
    const list = consoleLogs.get(origin) ?? []
    list.push(`${e.level === 'error' ? 'Error' : 'Warning'}: ${e.message.slice(0, 500)}`)
    consoleLogs.set(origin, list.slice(-50))
  })
}

/* ---------- real input ---------- */

/** The preview frame right now (it is replaced when the page changes). */
function frameOf(projectId: string, contents: WebContents): WebFrameMain {
  const frame = previewFrame(contents, previewUrl(projectId))
  if (!frame) throw new ToolError('The preview went away.')
  return frame
}

const attached = new WeakSet<WebContents>()

/** A DevTools protocol command on the Forge window (attached once). */
function cdp(contents: WebContents, method: string, params: object): Promise<unknown> {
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
async function assertPreviewFocused(contents: WebContents): Promise<void> {
  const focused = await contents
    .executeJavaScript(
      `(() => { const f = document.querySelector('.preview-stage iframe.site-frame'); if (!f) return false; if (document.activeElement !== f) f.focus(); return document.activeElement === f })()`
    )
    .catch(() => false)
  if (focused !== true)
    throw new ToolError('The preview does not have focus, so Forge did not type there.')
}

/** Mouse click via the DevTools protocol; falls back to Electron's input events. */
async function mouseClick(contents: WebContents, x: number, y: number): Promise<void> {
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

/* ---------- the tools ---------- */

function describe(look: Look): string {
  const lines = [
    `Page: ${look.path}  (${look.title || 'no title'})`,
    `Scrolled ${look.scrollY}px of ${look.pageHeight}px; window ${look.viewport.width}x${look.viewport.height}.`,
    '',
    'Things you can click or type into (use the number):'
  ]
  for (const i of look.items) {
    const bits = [`[${i.ref}] ${i.role}`, i.name ? `"${i.name}"` : '(no label)']
    if (i.href) bits.push(`-> ${i.href}`)
    if (i.value) bits.push(`value "${i.value}"`)
    if (i.checked !== null) bits.push(i.checked ? 'checked' : 'not checked')
    if (i.disabled) bits.push('disabled')
    if (i.where !== 'visible') bits.push(`(${i.where}, scroll to see)`)
    lines.push(bits.join(' '))
  }
  if (!look.items.length) lines.push('(nothing clickable)')
  lines.push('', 'Text on the page:', look.text || '(empty)')
  return lines.join('\n')
}

export async function look(projectId: string, screenshot = true): Promise<ToolResult> {
  const { contents, frame, rect } = await frameFor(projectId)
  watchConsole(contents)
  const info = await run<Look>(frame, page.LOOK)
  if (!screenshot) return { text: describe(info) }
  const image = await contents.capturePage(rect)
  const size = image.getSize()
  // Keeps the picture small enough for the AI while text stays readable.
  const scaled = size.width > 1280 ? image.resize({ width: 1280, quality: 'good' }) : image
  return {
    text: describe(info),
    image: { data: scaled.toJPEG(80).toString('base64'), mimeType: 'image/jpeg' }
  }
}

async function target(
  projectId: string,
  ref: number | undefined,
  text: string | undefined
): Promise<number> {
  if (ref) return ref
  if (!text) throw new ToolError('Say which element: its number from look, or its visible text.')
  const { frame } = await frameFor(projectId)
  const info = await run<Look>(frame, page.LOOK)
  const want = text.trim().toLowerCase()
  const hit =
    info.items.find((i) => i.name.toLowerCase() === want) ??
    info.items.find((i) => i.name.toLowerCase().includes(want))
  if (!hit)
    throw new ToolError(`Nothing clickable says "${text}". Use look to see what is on the page.`)
  return hit.ref
}

interface Pointed {
  contents: WebContents
  frame: WebFrameMain
  rect: Rect
  at: { x: number; y: number; box: Rect; card: boolean; editable: boolean; disabled: boolean }
}

async function pointAt(projectId: string, ref: number): Promise<Pointed> {
  const { contents, frame, rect } = await frameFor(projectId)
  const at = await run<{
    x: number
    y: number
    box: Rect
    card: boolean
    editable: boolean
    disabled: boolean
  } | null>(frame, page.locate(ref))
  if (!at)
    throw new ToolError(`There is no element [${ref}] any more. Use look again: the page changed.`)
  await sleep(60)
  await run(frame, page.showPointer(at.x, at.y, at.box)).catch(() => null)
  return { contents, frame, rect, at }
}

export async function click(projectId: string, ref?: number, text?: string): Promise<ToolResult> {
  const n = await target(projectId, ref, text)
  const { contents, rect, at } = await pointAt(projectId, n)
  if (at.disabled) throw new ToolError(`[${n}] is disabled, so clicking it does nothing.`)
  const x = rect.x + at.x
  const y = rect.y + at.y
  if (!insidePreview(rect, x, y))
    throw new ToolError(`[${n}] is not inside the visible preview, so Forge did not click it.`)
  const before = (await settle(projectId)).path
  // The click goes to whatever is on screen there: make sure that's the preview, not a
  // menu or dialog of Forge's own drawn over it.
  const onPreview = await contents
    .executeJavaScript(
      `(() => { const el = document.elementFromPoint(${x}, ${y}); return !!el && el.matches('.preview-stage iframe.site-frame') })()`
    )
    .catch(() => false)
  if (onPreview !== true)
    throw new ToolError(`Something in Forge is covering [${n}], so Forge did not click it.`)
  await run(frameOf(projectId, contents), page.ARM_CLICK)
  // A real mouse click through Chromium's input pipeline (like a person's), so hover
  // styles, menus and focus behave normally.
  await mouseClick(contents, x, y)
  await sleep(150)
  // If the page never saw it (e.g. the window is in the background), click directly.
  const how = await frameOf(projectId, contents)
    .executeJavaScript(page.confirmClick(n), true)
    .catch(() => 'mouse') // the page already moved on: the click landed
  if (how === 'gone') throw new ToolError(`[${n}] disappeared before Forge could click it.`)
  const after = await settle(projectId, before)
  return {
    text:
      after.path !== before
        ? `Clicked [${n}]. Now on ${after.path} (${after.title}). Use look to see it.`
        : `Clicked [${n}]. Still on ${after.path}. Use look to see what changed.`
  }
}

export async function type(
  projectId: string,
  ref: number | undefined,
  text: string,
  opts: { label?: string; clear?: boolean; submit?: boolean }
): Promise<ToolResult> {
  const n = await target(projectId, ref, opts.label)
  const { contents, frame, at } = await pointAt(projectId, n)
  if (!at.editable) throw new ToolError(`[${n}] is not a text field.`)
  if (at.card) throw new ToolError('Forge does not type into card number fields.')
  await assertPreviewFocused(contents)
  await run(frame, page.focusField(n, opts.clear ?? true))
  await assertPreviewFocused(contents)
  // Typed through the DevTools protocol, as Playwright does. (Electron's own
  // insertText can bring the whole app down when the field is inside the preview.)
  await cdp(contents, 'Input.insertText', { text }).catch(() => undefined)
  await sleep(80)
  // Some frameworks miss inserted text; set it directly if it didn't land.
  const now = await run<string | null>(frame, page.fieldValue(n))
  if (now !== null && !now.includes(text)) await run(frame, page.setValue(n, text))
  if (opts.submit)
    return press(projectId, 'Enter').then((r) => ({ text: `Typed into [${n}]. ${r.text}` }))
  return { text: `Typed into [${n}].` }
}

// key, code and Windows key code, as the DevTools protocol wants them.
const KEYS: Record<string, { key: string; code: string; vk: number; text?: string }> = {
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

export async function press(projectId: string, key: string): Promise<ToolResult> {
  const k = KEYS[key]
  if (!k) throw new ToolError(`Unknown key. Use one of: ${Object.keys(KEYS).join(', ')}.`)
  const { contents } = await frameFor(projectId)
  await assertPreviewFocused(contents)
  const before = (await settle(projectId)).path
  const base = { key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk }
  await cdp(contents, 'Input.dispatchKeyEvent', {
    type: k.text ? 'keyDown' : 'rawKeyDown',
    ...base,
    ...(k.text ? { text: k.text, unmodifiedText: k.text } : {})
  })
  await cdp(contents, 'Input.dispatchKeyEvent', { type: 'keyUp', ...base })
  const after = await settle(projectId, before)
  return { text: `Pressed ${key}.${after.path !== before ? ` Now on ${after.path}.` : ''}` }
}

export async function scroll(
  projectId: string,
  to: 'up' | 'down' | 'top' | 'bottom' | undefined,
  ref?: number
): Promise<ToolResult> {
  if (ref) {
    await pointAt(projectId, ref)
    return { text: `Scrolled [${ref}] into view.` }
  }
  const { frame } = await frameFor(projectId)
  const r = await run<{ scrollY: number; pageHeight: number }>(frame, page.scroll(to ?? 'down'))
  return { text: `Scrolled to ${r.scrollY}px of ${r.pageHeight}px.` }
}

export async function go(projectId: string, path: string): Promise<ToolResult> {
  if (!/^(\/|back$|forward$|reload$)/.test(path))
    throw new ToolError('Give a page of this site starting with "/", or back, forward, reload.')
  const { frame } = await frameFor(projectId)
  const res = await run<string>(frame, page.navigate(path))
  if (res === 'other-site') throw new ToolError('Forge only opens pages of this site.')
  const after = await settle(projectId, path === 'reload' ? undefined : '')
  return { text: `Now on ${after.path} (${after.title}).` }
}

export async function resize(projectId: string, device: 'desktop' | 'phone'): Promise<ToolResult> {
  emit('preview:control', {
    projectId,
    action: 'device',
    device: device === 'phone' ? 'mobile' : 'desktop'
  })
  await sleep(400)
  return { text: `The preview is now ${device} size. Use look to see it.` }
}

export async function logs(projectId: string): Promise<ToolResult> {
  const { contents } = await frameFor(projectId)
  watchConsole(contents)
  const origin = new URL(previewUrl(projectId)).origin
  const list = consoleLogs.get(origin) ?? []
  consoleLogs.set(origin, [])
  const status = previewStatus(projectId)
  const server =
    status.state === 'running' && status.attached
      ? `\nForge is using a server that was already running (port ${status.attached.port}), so it can't see that server's output. Ask the person to press “Let Forge run it” above the preview to see server errors.`
      : ''
  return {
    text:
      (list.length
        ? `Since the last check:\n${list.join('\n')}`
        : 'No errors or warnings in the browser since the last check. (Server errors show in Forge’s Logs panel; read them with your shell tools if needed.)') +
      server
  }
}

/** Start watching early so errors from the first page load are kept. */
export function prepare(): void {
  const win = getMainWindow()
  if (win) watchConsole(win.webContents)
}
