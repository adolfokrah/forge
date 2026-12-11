import type { WebContents, WebFrameMain } from 'electron'
import { scrollToSection } from './page-shot'
import type { PickedElement } from '@shared/models'

// Annotation tools for the live preview. The preview is a cross-origin iframe,
// so the renderer can't reach into it; the main process can, through the frame.

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

// Runs inside the user's site. Highlights what's under the mouse; a click picks
// it. Shift- or Cmd-click (or every click, in "several" mode) adds to a numbered
// selection instead; Enter or a plain click finishes, Escape cancels. The picked
// elements stay in window.__forgePicked so Forge can photograph each one.
// Everything it adds is removed afterwards.
const picker = (multi: boolean): string => `new Promise((resolve) => {
  const MULTI = ${multi}
  const css = (el, s) => { el.style.cssText = s; return el }
  const layer = css(document.createElement('div'), 'position:fixed;inset:0;pointer-events:none;z-index:2147483647')
  const box = css(document.createElement('div'), 'position:fixed;pointer-events:none;border:2px solid #0078D4;background:rgba(0,120,212,.12);border-radius:2px;transition:all .05s')
  const tag = css(document.createElement('div'), 'position:fixed;pointer-events:none;background:#0078D4;color:#fff;font:600 11px -apple-system,system-ui,sans-serif;padding:2px 6px;border-radius:3px')
  layer.append(box, tag)
  document.documentElement.append(layer)
  const picked = []
  const marks = []
  let current = null
  const selectorFor = (el) => {
    const parts = []
    while (el && el.nodeType === 1 && parts.length < 5 && el !== document.body) {
      let part = el.tagName.toLowerCase()
      if (el.id) { parts.unshift(part + '#' + CSS.escape(el.id)); break }
      const cls = [...el.classList].slice(0, 2).map((c) => '.' + CSS.escape(c)).join('')
      const parent = el.parentElement
      const same = parent ? [...parent.children].filter((c) => c.tagName === el.tagName) : []
      part += cls + (same.length > 1 ? ':nth-of-type(' + (same.indexOf(el) + 1) + ')' : '')
      parts.unshift(part)
      el = parent
    }
    return parts.join(' > ')
  }
  // Numbered outlines on everything selected so far; they follow scrolling.
  const drawMarks = () => {
    marks.forEach((m) => m.remove()); marks.length = 0
    picked.forEach((el, i) => {
      const r = el.getBoundingClientRect()
      const m = css(document.createElement('div'), 'position:fixed;pointer-events:none;border:2px solid #0078D4;border-radius:2px;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px')
      const n = css(document.createElement('div'), 'position:absolute;left:-2px;top:-20px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#0078D4;color:#fff;font:700 11px/18px -apple-system,system-ui,sans-serif;text-align:center')
      n.textContent = String(i + 1)
      m.append(n); layer.append(m); marks.push(m)
    })
    window.__forgePickCount = picked.length
  }
  const move = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el || el === current || layer.contains(el)) return
    current = el
    const r = el.getBoundingClientRect()
    Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
    tag.textContent = el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '')
    Object.assign(tag.style, { left: r.left + 'px', top: Math.max(0, r.top - 20) + 'px' })
  }
  const off = () => {
    removeEventListener('mousemove', move, true)
    removeEventListener('click', click, true)
    removeEventListener('keydown', key, true)
    removeEventListener('scroll', drawMarks, true)
    window.__forgePickCancel = window.__forgePickFinish = undefined
  }
  const finish = () => {
    off()
    layer.remove()
    window.__forgePicked = picked
    // Each picked element's details; its picture is taken next, one at a time.
    resolve(picked.map((el) => ({
      selector: selectorFor(el),
      tag: el.tagName.toLowerCase(),
      text: (el.innerText || '').trim().slice(0, 300),
      html: el.outerHTML.slice(0, 1500)
    })))
  }
  const cancel = () => { picked.length = 0; finish() }
  const click = (e) => {
    e.preventDefault(); e.stopPropagation()
    const el = current || document.elementFromPoint(e.clientX, e.clientY)
    if (!el) return
    const adding = MULTI || e.shiftKey || e.metaKey || e.ctrlKey
    const at = picked.indexOf(el)
    if (adding) {
      if (at >= 0) picked.splice(at, 1)
      else picked.push(el)
      drawMarks()
      return
    }
    if (at < 0) picked.push(el)
    finish()
  }
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cancel() }
    else if (e.key === 'Enter' && picked.length) { e.preventDefault(); finish() }
  }
  window.__forgePickCancel = cancel
  window.__forgePickFinish = () => (picked.length ? finish() : cancel())
  window.__forgePickClear = () => { picked.length = 0; drawMarks() }
  window.__forgePickCount = 0
  addEventListener('mousemove', move, true)
  addEventListener('click', click, true)
  addEventListener('keydown', key, true)
  addEventListener('scroll', drawMarks, true)
})`

/** Brings picked element i into view and says where it is; cleans up after the last one. */
const PLACE = (i: number): string => `(() => {
  const el = (window.__forgePicked || [])[${i}]
  if (!el) return null
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
})()`
const CLEAN = `(() => { window.__forgePicked = undefined; return true })()`

/** The iframe showing the preview, found by its URL. */
export function previewFrame(contents: WebContents, previewUrl: string): WebFrameMain | null {
  const origin = new URL(previewUrl).origin
  const sameOrigin = (url: string): boolean => {
    try {
      return new URL(url).origin === origin
    } catch {
      return false
    }
  }
  return contents.mainFrame.framesInSubtree.find((f) => sameOrigin(f.url)) ?? null
}

const clamp = (r: Rect, bound: Rect): Rect => {
  const x = Math.max(bound.x, Math.floor(r.x))
  const y = Math.max(bound.y, Math.floor(r.y))
  const right = Math.min(bound.x + bound.width, Math.ceil(r.x + r.width))
  const bottom = Math.min(bound.y + bound.height, Math.ceil(r.y + r.height))
  return { x, y, width: Math.max(1, right - x), height: Math.max(1, bottom - y) }
}

/** Screenshot of part of the window, as PNG bytes. */
export async function capture(contents: WebContents, rect: Rect): Promise<Uint8Array> {
  const image = await contents.capturePage(rect)
  return new Uint8Array(image.toPNG())
}

/**
 * Lets the user click elements in the preview: one, or several with Shift-click
 * (or every click when `multi`). `frameRect` is where the iframe sits in the
 * window, so each element's screenshot lands in the right place.
 */
export async function pickElements(
  contents: WebContents,
  previewUrl: string,
  frameRect: Rect,
  multi = false
): Promise<PickedElement[]> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) throw new Error('The preview is not showing yet.')
  const picked = (await frame.executeJavaScript(picker(multi), true)) as Omit<
    PickedElement,
    'image'
  >[]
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
    out.push({ ...picked[i], image: await capture(contents, area) })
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
  await previewFrame(contents, previewUrl)
    ?.executeJavaScript('window.__forgePickClear && window.__forgePickClear()')
    .catch(() => {})
}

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

// Reads where the site is and which pages it links to. Runs in the site's frame.
const PAGE_INFO = `(() => {
  const seen = new Set(['/'])
  for (const a of document.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.getAttribute('href'), location.href)
      if (u.origin === location.origin && !u.pathname.match(/\\.[a-z0-9]+$/i)) seen.add(u.pathname)
    } catch {}
  }
  return { path: location.pathname + location.hash, title: document.title, pages: [...seen].sort().slice(0, 50) }
})()`

export async function pageInfo(
  contents: WebContents,
  previewUrl: string
): Promise<PageInfo | null> {
  const frame = previewFrame(contents, previewUrl)
  if (!frame) return null
  return (await frame.executeJavaScript(PAGE_INFO).catch(() => null)) as PageInfo | null
}

/** Sends the preview to another page of the same site. */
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
  // A section (/#pricing): once the page has drawn, scroll to it (sites that draw after
  // loading miss the browser's own jump).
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
