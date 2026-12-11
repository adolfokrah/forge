import type { WebContents, WebFrameMain } from 'electron'
import { getMainWindow } from '../../lib/main-window'
import { emit } from '../../lib/events'
import { previewStatus } from '../preview/dev-server'
import type { Rect } from '../preview/inspect'
import * as page from './page-scripts'
import { consoleLogs, watchConsole } from './console-logs'
import { describe, type Look } from './describe-page'
import { assertPreviewFocused, cdp, insidePreview, KEYS, mouseClick } from './input'
import { frameFor, frameOf, previewUrl, run, settle, sleep } from './preview-frame'
import { ToolError, type ToolResult } from './tool-error'

// The AI's hands and eyes in the live preview: it looks at the page, clicks,
// types and moves between pages, and the person watches it happen in Forge.
// Only the project's own preview is reachable; other sites are refused.

export { insidePreview } from './input'
export { ToolError, type ToolResult } from './tool-error'

/** Looks at the preview: the page as text, and a picture unless told not to. */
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

/** Clicks an element (by its number from look, or its text) with a real mouse click. */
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

/** Types text into a field, optionally clearing it first and pressing Enter after. */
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

/** Presses one key in the preview. */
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

/** Scrolls the page, or brings one element into view. */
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

/** Opens a page of this site, or goes back, forward or reloads. */
export async function go(projectId: string, path: string): Promise<ToolResult> {
  if (!/^(\/|back$|forward$|reload$)/.test(path))
    throw new ToolError('Give a page of this site starting with "/", or back, forward, reload.')
  const { frame } = await frameFor(projectId)
  const res = await run<string>(frame, page.navigate(path))
  if (res === 'other-site') throw new ToolError('Forge only opens pages of this site.')
  const after = await settle(projectId, path === 'reload' ? undefined : '')
  return { text: `Now on ${after.path} (${after.title}).` }
}

/** Switches the preview between desktop and phone size. */
export async function resize(projectId: string, device: 'desktop' | 'phone'): Promise<ToolResult> {
  emit('preview:control', {
    projectId,
    action: 'device',
    device: device === 'phone' ? 'mobile' : 'desktop'
  })
  await sleep(400)
  return { text: `The preview is now ${device} size. Use look to see it.` }
}

/** The preview's errors and warnings since the last check. */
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
