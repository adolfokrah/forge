import type { WebContents, WebFrameMain } from 'electron'
import { scrollToSection } from './page-shot'
import { onPreviewSite } from './view-rules'
import type { PickedElement } from '@shared/models'
import { CLEAN, PAGE_INFO, picker, PLACE, SITE_COMPONENTS } from './inspect-scripts'
import { clamp, type Rect } from './rect'
import { askPickNote, cancelPickNote } from './pick-bar'
import { noteLabel } from './pick-bar-page'

// Annotation tools for the live preview. The preview is its own browser view
// (preview-view.ts), so the renderer can't reach into it; the main process can.

export type { Rect } from './rect'

/** The frame showing the preview in `contents` (the preview's view), found by its URL. */
export function previewFrame(contents: WebContents, previewUrl: string): WebFrameMain | null {
  return contents.mainFrame.framesInSubtree.find((f) => onPreviewSite(f.url, previewUrl)) ?? null
}

/** Screenshot of part of `contents` (the window, or the preview's view), as PNG bytes. */
export async function capture(contents: WebContents, rect: Rect): Promise<Uint8Array> {
  const image = await contents.capturePage(rect)
  return new Uint8Array(image.toPNG())
}

/** The notes of the running pick, in the order of the elements picked (undefined: none yet). */
let liveNotes: (string | undefined)[] = []

/**
 * While Annotate runs, answers the page's requests for a note. The note is typed in Forge's
 * own bar and kept here, so the site never sees it. Returns what stops the watching.
 */
function watchNotes(frame: WebFrameMain, notes: (string | undefined)[]): () => void {
  let busy = false
  let last = 0
  const timer = setInterval(async () => {
    if (busy) return
    busy = true
    try {
      const ask = (await frame
        .executeJavaScript('window.__forgeNoteAsk || null')
        .catch(() => null)) as { n: number; index: number; isNew: boolean; label: unknown } | null
      if (!ask || ask.n === last || !Number.isInteger(ask.index) || ask.index < 0) return
      last = ask.n
      if (ask.isNew) notes[ask.index] = undefined
      const answer = await askPickNote(noteLabel(ask.label), notes[ask.index] ?? '', !ask.isNew)
      // A new element asked about and then cancelled is dropped, like Remove.
      const remove = answer.action === 'remove' || (answer.action === 'cancel' && ask.isNew)
      if (answer.action === 'save') notes[ask.index] = answer.text || undefined
      if (remove) notes.splice(ask.index, 1)
      await frame
        .executeJavaScript(`window.__forgeNoteDone && window.__forgeNoteDone(${remove})`)
        .catch(() => undefined)
    } finally {
      busy = false
    }
  }, 150)
  return () => clearInterval(timer)
}

/**
 * Lets the user click elements in the preview: one, or several with Shift-click
 * (or every click when `multi`). `frameRect` is the preview's box in `contents`,
 * so each element's screenshot lands in the right place.
 */
export async function pickElements(
  contents: WebContents,
  previewUrl: string,
  frameRect: Rect,
  multi = false
): Promise<PickedElement[]> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) throw new Error('The preview is not showing yet.')
  const notes: (string | undefined)[] = []
  liveNotes = notes
  const stopWatching = multi ? watchNotes(frame, notes) : () => undefined
  let picked: Omit<PickedElement, 'image'>[]
  try {
    picked = (await frame.executeJavaScript(picker(multi), true)) as Omit<PickedElement, 'image'>[]
  } finally {
    stopWatching()
    cancelPickNote()
  }
  const out: PickedElement[] = []
  const pad = 8
  for (let i = 0; i < picked.length; i++) {
    const r = (await frame.executeJavaScript(PLACE(i))) as Rect | null
    if (!r) continue
    // Let the page settle after scrolling the element into view.
    await new Promise((res) => setTimeout(res, 60))
    const area = clamp(
      {
        x: frameRect.x + r.x - pad,
        y: frameRect.y + r.y - pad,
        width: r.width + pad * 2,
        height: r.height + pad * 2
      },
      frameRect
    )
    out.push({
      ...picked[i],
      ...(notes[i] ? { comment: notes[i] } : {}),
      image: await capture(contents, area)
    })
  }
  await frame.executeJavaScript(CLEAN).catch(() => {})
  return out
}

/** Finishes a "select several" pick with what's selected so far. */
export async function finishPick(contents: WebContents, previewUrl: string): Promise<void> {
  await previewFrame(contents, previewUrl)
    ?.executeJavaScript('window.__forgePickFinish && window.__forgePickFinish()')
    .catch(() => {})
}

/** How many elements are selected so far in a running pick. */
export async function pickCount(contents: WebContents, previewUrl: string): Promise<number> {
  return Number(
    await previewFrame(contents, previewUrl)
      ?.executeJavaScript('window.__forgePickCount || 0')
      .catch(() => 0)
  )
}

/** Unselects everything in a running pick, and keeps picking. */
export async function clearPick(contents: WebContents, previewUrl: string): Promise<void> {
  liveNotes.length = 0
  cancelPickNote()
  await previewFrame(contents, previewUrl)
    ?.executeJavaScript('window.__forgePickClear && window.__forgePickClear()')
    .catch(() => {})
}

/** Cancels a running pick without picking anything. */
export async function cancelPick(contents: WebContents, previewUrl: string): Promise<void> {
  await previewFrame(contents, previewUrl)
    ?.executeJavaScript('window.__forgePickCancel && window.__forgePickCancel()')
    .catch(() => {})
}

export interface PageInfo {
  /** Current path, e.g. "/pricing". */
  path: string
  title: string
  /** Same-site pages linked from the current page, e.g. ["/", "/shop"]. */
  pages: string[]
}

/** Where the preview is and which pages of the site it links to, or null. */
export async function pageInfo(
  contents: WebContents,
  previewUrl: string
): Promise<PageInfo | null> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) return null
  return (await frame.executeJavaScript(PAGE_INFO).catch(() => null)) as PageInfo | null
}

/** Sends a tab that's on the site to another page of it (the address bar follows). */
export async function goToPage(
  contents: WebContents,
  previewUrl: string,
  path: string
): Promise<void> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) throw new Error('The preview is not showing yet.')
  // Only paths on the same site; JSON-encoding keeps the value a plain string.
  await frame.executeJavaScript(
    `(() => { const u = new URL(${JSON.stringify(path)}, location.origin); if (u.origin === location.origin) location.assign(u.href) })()`
  )
  await scrollToPageSection(contents, previewUrl, path)
}

/**
 * A section (/#pricing): once the page has drawn, scrolls to it (sites that draw after
 * loading miss the browser's own jump).
 */
export async function scrollToPageSection(
  contents: WebContents,
  previewUrl: string,
  path: string
): Promise<void> {
  const section = decodeURIComponent(new URL(path, 'http://x').hash.slice(1))
  if (!section) return
  for (const wait of [300, 900, 1800]) {
    await new Promise((r) => setTimeout(r, wait))
    const now = previewFrame(contents, previewUrl)
    if (now && (await now.executeJavaScript(scrollToSection(section)).catch(() => false))) return
  }
}

/**
 * The address the live preview is showing (its path, like /pricing), or null when it isn't
 * showing. Read from the preview's frame in Forge's window, without running anything in it.
 */
export function previewPath(contents: WebContents[], previewUrl: string): string | null {
  for (const c of contents) {
    const frame = previewFrame(c, previewUrl)
    if (!frame) continue
    try {
      return new URL(frame.url).pathname || '/'
    } catch {
      return null
    }
  }
  return null
}

/** The site's components as the preview draws them (see SITE_COMPONENTS), or null. */
export async function siteComponents(
  contents: WebContents,
  previewUrl: string
): Promise<Record<string, unknown> | null> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) return null
  return (await frame.executeJavaScript(SITE_COMPONENTS).catch(() => null)) as Record<
    string,
    unknown
  > | null
}
