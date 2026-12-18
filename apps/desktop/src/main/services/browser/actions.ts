import { getProject } from '../projects/store'
import { backgroundContents } from './background-page'
import { projectPath } from '../files/safe-write'
import { isLocalOrigin } from '../../app/local-origin'
import { openTab, previewContents, showSiteTab, siteContents } from '../preview/preview-view'
import { navigateTarget } from './navigate-rules'
import { describe, type Look } from './describe-page'
import { cdp, insidePreview, mouseButton, mouseMove } from './input'
import { networkLines } from './network-log'
import * as page from './page-scripts'
import * as more from './page-scripts-more'
import { frameFor, run, settle, sleep } from './preview-frame'
import { connectedWindow } from './app-windows'
import { ToolError, type ToolResult } from './tool-error'
import { allowed } from './permission'

// The standard browser tools beyond look/click/type (browser_hover, browser_select_option,
// browser_fill_form, browser_drag, browser_file_upload, browser_wait_for,
// browser_handle_dialog, browser_navigate, browser_network_requests), on the tab that
// shows. Same rules as tools.ts: the preview's tabs only, card fields never, typing on
// another website only with the person's yes.

/** Where a numbered element's middle is, scrolled into view (and the pointer shown there). */
async function point(
  projectId: string,
  ref: number
): Promise<{ x: number; y: number; card: boolean; editable: boolean }> {
  const { frame, rect } = await frameFor(projectId)
  const at = await run<{
    x: number
    y: number
    box: object
    card: boolean
    editable: boolean
  } | null>(frame, page.locate(ref))
  if (!at) throw new ToolError(`There is no element [${ref}] any more. Use browser_snapshot again.`)
  if (!insidePreview(rect, at.x, at.y))
    throw new ToolError(`[${ref}] is not inside the visible preview.`)
  await run(frame, page.showPointer(at.x, at.y, at.box)).catch(() => null)
  return at
}

/** Asks first when the tab is another website (not the person's site). */
async function mayType(projectId: string, what: string): Promise<void> {
  const where = (backgroundContents(projectId) ?? previewContents())?.getURL() ?? ''
  if (isLocalOrigin(where)) return
  const host = new URL(where).host
  if (!(await allowed(projectId, `Type on ${host}?`, `The AI wants to ${what} on ${host}.`)))
    throw new ToolError(`The person said no to typing on ${host}. Don't try again unless they ask.`)
}

export async function snapshot(projectId: string): Promise<ToolResult> {
  const { frame } = await frameFor(projectId)
  return { text: describe(await run<Look>(frame, page.LOOK)) }
}

export async function screenshot(projectId: string): Promise<ToolResult> {
  const { contents, rect } = await frameFor(projectId)
  const image = await contents.capturePage(rect)
  const scaled = image.getSize().width > 1280 ? image.resize({ width: 1280 }) : image
  return {
    text: 'Screenshot of the tab that shows.',
    image: { data: scaled.toJPEG(80).toString('base64'), mimeType: 'image/jpeg' }
  }
}

export async function hover(projectId: string, ref: number): Promise<ToolResult> {
  const at = await point(projectId, ref)
  const { contents } = await frameFor(projectId)
  await mouseMove(contents, [{ x: at.x, y: at.y }])
  await sleep(200)
  return { text: `Hovering over [${ref}]. Use browser_snapshot to see what opened.` }
}

export async function selectOption(
  projectId: string,
  ref: number,
  values: string[]
): Promise<ToolResult> {
  if (!values.length) throw new ToolError('Say which option to pick.')
  await point(projectId, ref)
  await mayType(projectId, `pick "${values.join(', ')}" in a list`)
  const { frame } = await frameFor(projectId)
  const r = await run<{ error?: string; picked?: string[]; options?: string[] }>(
    frame,
    more.selectOption(ref, values)
  )
  if (r.error === 'gone') throw new ToolError(`There is no element [${ref}] any more.`)
  if (r.error) throw new ToolError(`[${ref}] is not a dropdown list.`)
  if (!r.picked?.length)
    throw new ToolError(`None of those are in [${ref}]. Its options: ${r.options?.join(', ')}`)
  return { text: `Picked ${r.picked.join(', ')} in [${ref}].` }
}

export async function drag(projectId: string, from: number, to: number): Promise<ToolResult> {
  const a = await point(projectId, from)
  const { contents, frame } = await frameFor(projectId)
  const b = await run<{ x: number; y: number } | null>(frame, page.locate(to))
  if (!b) throw new ToolError(`There is no element [${to}] any more.`)
  await mouseMove(contents, [{ x: a.x, y: a.y }])
  await mouseButton(contents, true, a.x, a.y)
  const steps = Array.from({ length: 8 }, (_, i) => ({
    x: Math.round(a.x + ((b.x - a.x) * (i + 1)) / 8),
    y: Math.round(a.y + ((b.y - a.y) * (i + 1)) / 8)
  }))
  await mouseMove(contents, steps, 1)
  await mouseButton(contents, false, b.x, b.y)
  return { text: `Dragged [${from}] onto [${to}]. Use browser_snapshot to see the result.` }
}

/** Files from the project folder only, into a file field. */
export async function upload(projectId: string, ref: number, paths: string[]): Promise<ToolResult> {
  if (!paths.length) throw new ToolError('Say which files, by their path in the project.')
  await point(projectId, ref)
  const { contents, frame } = await frameFor(projectId)
  if (!(await run<boolean>(frame, more.isFileInput(ref))))
    throw new ToolError(`[${ref}] is not a file field.`)
  await mayType(projectId, `upload ${paths.join(', ')}`)
  const dir = (await getProject(projectId)).path
  const files: string[] = []
  for (const p of paths) {
    const abs = await projectPath(dir, p).catch(() => null)
    if (!abs) throw new ToolError(`${p} is not a file in this project.`)
    files.push(abs)
  }
  const found = (await cdp(contents, 'Runtime.evaluate', {
    expression: more.elementExpr(ref)
  })) as {
    result?: { objectId?: string }
  }
  const objectId = found.result?.objectId
  if (!objectId) throw new ToolError(`There is no element [${ref}] any more.`)
  await cdp(contents, 'DOM.setFileInputFiles', { files, objectId })
  return { text: `Put ${files.length} file${files.length > 1 ? 's' : ''} in [${ref}].` }
}

/** Waits for text to show or go (or a few seconds), at most 15 seconds. */
export async function waitFor(
  projectId: string,
  opts: { text?: string; textGone?: string; time?: number }
): Promise<ToolResult> {
  if (!opts.text && !opts.textGone) {
    const s = Math.min(15, Math.max(0, opts.time ?? 1))
    await sleep(s * 1000)
    return { text: `Waited ${s}s.` }
  }
  const until = Date.now() + Math.min(15, opts.time ?? 15) * 1000
  while (Date.now() < until) {
    const { frame } = await frameFor(projectId)
    const has = opts.text
      ? await run<boolean>(frame, more.hasText(opts.text)).catch(() => false)
      : true
    const gone = opts.textGone
      ? !(await run<boolean>(frame, more.hasText(opts.textGone)).catch(() => true))
      : true
    if (has && gone)
      return { text: opts.text ? `"${opts.text}" is on the page.` : `"${opts.textGone}" is gone.` }
    await sleep(300)
  }
  throw new ToolError(
    `Waited 15s; ${opts.text ? `"${opts.text}" never showed` : `"${opts.textGone}" is still there`}.`
  )
}

/** How the page's next alert/confirm/prompt is answered. */
export async function handleDialog(
  projectId: string,
  accept: boolean,
  promptText: string
): Promise<ToolResult> {
  const { frame } = await frameFor(projectId)
  await run(frame, more.dialogChoice(accept, promptText))
  return { text: `The page's next dialogs will be ${accept ? 'accepted' : 'dismissed'}.` }
}

/** Dialogs the page showed during an action, as a line for its result (or ''). */
export async function dialogsLine(projectId: string): Promise<string> {
  const { frame } = await frameFor(projectId).catch(() => ({ frame: null }))
  if (!frame) return ''
  const list = await run<{ type: string; message: string }[]>(frame, more.TAKE_DIALOGS).catch(
    () => []
  )
  return list.length
    ? `\nThe page showed: ${list.map((d) => `${d.type} "${d.message}"`).join('; ')} (answered automatically; change with browser_handle_dialog).`
    : ''
}

/**
 * Opens an address in the tab that shows: a page of the site ("/menu"), or a full
 * address. Another website asked for in the site's own tab opens in a new tab instead.
 */
export async function navigate(projectId: string, url: string): Promise<ToolResult> {
  const { contents } = await frameFor(projectId)
  // A hidden page (the person is elsewhere) is the site's own tab.
  const own = contents === siteContents() || contents === backgroundContents(projectId)
  const to = navigateTarget(contents.getURL(), url, own)
  if ('refuse' in to) throw new ToolError(to.refuse)
  return go(projectId, to)
}

/** Opens what navigateTarget chose: the site's own tab, a new tab, or the tab that shows. */
export async function go(
  projectId: string,
  to: { open: 'site' | 'here' | 'new-tab'; href: string }
): Promise<ToolResult> {
  // A desktop app's window shows only the app (its links to websites open in the browser).
  const app = connectedWindow(projectId)
  if (app) {
    if (to.open !== 'site')
      throw new ToolError(
        'The app window shows only the app. Websites open in the person’s browser.'
      )
    await app.loadURL(to.href).catch(() => undefined)
    const after = await settle(projectId)
    return { text: `Now on ${after.path} (${after.title}) in the app window.` }
  }
  // Out of sight there are no tabs: every page opens in the hidden page.
  const hidden = backgroundContents(projectId)
  if (hidden) {
    if (to.open === 'new-tab')
      throw new ToolError(
        'Other websites open only while the preview is on screen; the person is elsewhere in Forge now.'
      )
    await hidden.loadURL(to.href).catch(() => undefined)
    const after = await settle(projectId)
    return { text: `Now on ${after.path} (${after.title}), out of sight.` }
  }
  if (to.open === 'site') {
    const site = siteContents()
    if (!site) throw new ToolError('The preview is not showing yet.')
    showSiteTab()
    await site.loadURL(to.href).catch(() => undefined)
    const after = await settle(projectId)
    return { text: `On the site’s own tab (tab 1): ${after.path} (${after.title}).` }
  }
  if (to.open === 'new-tab') {
    const id = openTab(to.href)
    const after = await settle(projectId)
    return {
      text: `Opened ${new URL(to.href).host} in a new tab [${id}] (the site keeps its own tab). Now on ${after.title || to.href}.`
    }
  }
  await previewContents()
    ?.loadURL(to.href)
    .catch(() => undefined)
  const after = await settle(projectId)
  return { text: `Now on ${after.path} (${after.title}).` }
}

/** The requests the tab that shows made, newest last. */
export async function network(projectId: string): Promise<ToolResult> {
  const { contents } = await frameFor(projectId)
  const lines = networkLines(contents)
  return {
    text: lines.length
      ? `Requests (newest last):\n${lines.slice(-60).join('\n')}`
      : 'No requests seen yet. They are kept from the first browser tool use on this tab.'
  }
}
