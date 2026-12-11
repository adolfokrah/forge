import { stat } from 'fs/promises'
import {
  projectPath,
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'

// Components for Artifacts: reusable pieces of a sketch (buttons, cards, headers…), each
// a plain HTML file in .forge/artifacts/components/<name>.html with one <template> per
// variant and {placeholders} for its properties. Forge turns them into custom elements
// (<c-button variant="secondary" label="Buy">) that every frame can use, and redraws
// every instance when a component changes. The AI only ever writes plain HTML.

export const COMPONENTS_DIR = '.forge/artifacts/components'
const FRAMES_DIR = '.forge/artifacts/frames'
const NAME = /^[a-z][a-z0-9-]{0,40}$/

export interface Component {
  /** Lower-case name; the tag is c-<name>. */
  name: string
  /** What people call it ("Button", "Product card"). */
  title: string
  kind: 'primitive' | 'composite'
  /** The project file it mirrors (src/components/ui/button.tsx), if any. */
  source?: string
  /** Variant name → its template HTML, in file order. */
  variants: Record<string, string>
  order: string[]
  /** Properties ({label}, {price}…) and their default values. */
  props: string[]
  defaults: Record<string, string>
  /** CSS the component needs (a <style> in its file), added to frames once. */
  css: string
}

/** Reads one component file. Exported for tests. */
export function parseComponent(name: string, html: string): Component | null {
  if (!NAME.test(name)) return null
  const head = /<!--\s*component\b([\s\S]*?)-->/i.exec(html.slice(0, 4000))
  const attrs = Object.fromEntries(
    [...(head?.[1] ?? '').matchAll(/([a-z]+)\s*=\s*"([^"]*)"/gi)].map((a) => [
      a[1].toLowerCase(),
      a[2]
    ])
  )
  const variants: Record<string, string> = {}
  const order: string[] = []
  for (const m of html.matchAll(/<template\b([^>]*)>([\s\S]*?)<\/template>/gi)) {
    const v =
      /variant\s*=\s*"([^"]+)"/i.exec(m[1])?.[1]?.trim() ||
      (order.length ? `v${order.length + 1}` : 'default')
    if (variants[v] !== undefined) continue
    variants[v] = m[2].trim()
    order.push(v)
  }
  if (!order.length) return null
  const found = new Set<string>()
  for (const t of Object.values(variants))
    for (const p of t.matchAll(/\{([a-z][a-z0-9_-]{0,30})\}/gi))
      if (p[1] !== 'content') found.add(p[1])
  const defaults: Record<string, string> = {}
  for (const pair of (attrs.defaults ?? '').split(';')) {
    const i = pair.indexOf('=')
    if (i > 0) defaults[pair.slice(0, i).trim()] = pair.slice(i + 1).trim()
  }
  // CSS outside the templates is the component's own; added to frames once.
  const outside = html.replace(/<template\b[\s\S]*?<\/template>/gi, '')
  const css = [...outside.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1].trim())
    .join('\n')
  return {
    name,
    title:
      attrs.name?.slice(0, 60) || name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()),
    kind: attrs.kind === 'composite' ? 'composite' : 'primitive',
    ...(attrs.source ? { source: attrs.source.slice(0, 200) } : {}),
    variants,
    order,
    props: [...found],
    defaults,
    css
  }
}

/** Every component, primitives first, and when the folder last changed. */
export async function listComponents(dir: string): Promise<{ list: Component[]; version: number }> {
  const list: Component[] = []
  let version = 0
  for (const e of await readProjectDir(dir, COMPONENTS_DIR).catch(() => [])) {
    if (!e.isFile() || !e.name.endsWith('.html')) continue
    const name = e.name.slice(0, -5)
    const html = await readProjectFile(dir, `${COMPONENTS_DIR}/${e.name}`)
    const c = html ? parseComponent(name, html) : null
    if (!c) continue
    list.push(c)
    const path = await projectPath(dir, `${COMPONENTS_DIR}/${e.name}`).catch(() => null)
    const s = path ? await stat(path).catch(() => null) : null
    if (s) version = Math.max(version, Math.round(s.mtimeMs))
  }
  list.sort((a, b) =>
    a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'primitive' ? -1 : 1
  )
  return { list, version }
}

/** What frames get: each component's variants, properties and CSS, by name. */
export function registry(
  list: Component[]
): Record<string, Pick<Component, 'variants' | 'order' | 'props' | 'defaults' | 'css'>> {
  return Object.fromEntries(
    list.map((c) => [
      c.name,
      { variants: c.variants, order: c.order, props: c.props, defaults: c.defaults, css: c.css }
    ])
  )
}

/**
 * The script frames load (components.js): defines a custom element per component that
 * draws its variant with its properties, in the page itself (so style.css applies), and
 * redraws every instance when the board says components changed.
 */
export function componentsScript(list: Component[]): string {
  const reg = JSON.stringify(registry(list)).replace(/</g, '\\u003c')
  return `(() => {
  const R = { defs: ${reg} }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const draw = (el) => {
    const d = R.defs[el.localName.slice(2)]
    if (!d) return
    if (el.__content === undefined) el.__content = el.innerHTML
    const v = d.variants[el.getAttribute('variant')] !== undefined ? el.getAttribute('variant') : d.order[0]
    el.innerHTML = d.variants[v].replace(/\\{([a-z][a-z0-9_-]*)\\}/gi, (m, k) =>
      k === 'content' ? el.__content : esc(el.hasAttribute(k) ? el.getAttribute(k) : (d.defaults[k] ?? '')))
  }
  const styles = () => {
    let s = document.getElementById('forge-components')
    if (!s) { s = document.createElement('style'); s.id = 'forge-components'; (document.head || document.documentElement).appendChild(s) }
    s.textContent = 'c-' + Object.keys(R.defs).join(',c-') + '{display:contents}' + Object.values(R.defs).map((d) => d.css).join('\\n')
  }
  const define = (name) => {
    if (customElements.get('c-' + name)) return
    customElements.define('c-' + name, class extends HTMLElement {
      connectedCallback() { draw(this) }
      static get observedAttributes() { return ['variant', ...((R.defs[name] && R.defs[name].props) || [])] }
      attributeChangedCallback() { if (this.__content !== undefined) draw(this) }
    })
  }
  const all = () => [...document.querySelectorAll('*')].filter((el) => el.localName.startsWith('c-'))
  styles()
  Object.keys(R.defs).forEach(define)
  window.__forgeComponents = R
  addEventListener('message', async (e) => {
    if (e.source !== parent || !e.data || e.data.forge !== 'artifacts' || e.data.type !== 'components') return
    try {
      const res = await fetch(new URL('components.json?v=' + e.data.v, document.baseURI))
      R.defs = await res.json()
      styles()
      Object.keys(R.defs).forEach(define)
      all().forEach(draw)
    } catch {}
  })
})()`
}

/* ---------- the Components page: one sheet per component, written by Forge ---------- */

export const SHEET_PREFIX = 'cmp-'
const escHtml = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

/** A frame showing every variant of a component, side by side (Forge keeps it in step). */
export function sheetHtml(c: Component): string {
  const props = (): string =>
    c.props
      .map((p) => ` ${p}="${escHtml(c.defaults[p] ?? p.replace(/^./, (x) => x.toUpperCase()))}"`)
      .join('')
  return `<!-- frame name="${escHtml(c.title)}" size="desktop" group="Components" page="Components" -->
<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>
html,body{background:transparent!important}
body{margin:0;padding:40px 48px 48px;font:14px/1.5 system-ui,sans-serif;color:var(--paper,#111)}
.cmp-head{display:flex;align-items:baseline;gap:12px;margin-bottom:28px;color:#b98aff}
.cmp-head h1{margin:0;font:600 22px/1.2 system-ui,sans-serif}
.cmp-head small{opacity:.75;font-family:ui-monospace,monospace;font-size:12px}
.cmp-grid{display:flex;flex-wrap:wrap;gap:28px 36px;align-items:flex-start}
.cmp-cell{display:flex;flex-direction:column;gap:10px;min-width:120px}
.cmp-cell>span{font:12px ui-monospace,monospace;color:#b98aff;opacity:.8}
</style></head><body>
<div class="cmp-head"><h1>${escHtml(c.title)}</h1><small>&lt;c-${c.name}&gt;${c.source ? ` · ${escHtml(c.source)}` : ''}</small></div>
<div class="cmp-grid">
${c.order.map((v) => `  <div class="cmp-cell"><span>${escHtml(v)}</span><div><c-${c.name} variant="${escHtml(v)}"${props()}></c-${c.name}></div></div>`).join('\n')}
</div>
</body></html>
`
}

/**
 * Keeps the Components page's sheets in step with the components: writes a sheet for a
 * new or changed component and removes sheets of deleted ones. Returns whether anything
 * changed.
 */
export async function syncSheets(dir: string, list: Component[]): Promise<boolean> {
  let changed = false
  // Sheets of components that are gone leave the board.
  for (const e of await readProjectDir(dir, FRAMES_DIR).catch(() => []))
    if (
      e.isFile() &&
      e.name.startsWith(SHEET_PREFIX) &&
      !list.some((c) => `${SHEET_PREFIX}${c.name}.html` === e.name)
    ) {
      await removeFromProject(dir, `${FRAMES_DIR}/${e.name}`)
      changed = true
    }
  for (const c of list) {
    const file = `${FRAMES_DIR}/${SHEET_PREFIX}${c.name}.html`
    const html = sheetHtml(c)
    if ((await readProjectFile(dir, file)) !== html) {
      await writeProjectFile(dir, file, html)
      changed = true
    }
  }
  return changed
}

/* ---------- instances in frames ---------- */

/** The opening tags of every c-<name> in a frame, in order. */
function opens(html: string, name: string): RegExpMatchArray[] {
  return [...html.matchAll(new RegExp(`<c-${name}\\b([^>]*)>`, 'gi'))]
}

/** Which components a frame uses (for the brief and "used in"). */
export function componentsIn(html: string): string[] {
  return [...new Set([...html.matchAll(/<c-([a-z][a-z0-9-]*)\b/gi)].map((m) => m[1].toLowerCase()))]
}

/** Sets (or removes, with null) an attribute on the nth c-<name> in a frame's file. */
export async function setInstanceAttr(
  dir: string,
  frame: string,
  name: string,
  index: number,
  attr: string,
  value: string | null
): Promise<void> {
  if (!NAME.test(name) || !/^[a-z][a-z0-9_-]{0,30}$/i.test(attr))
    throw new Error('That is not a component property.')
  const file = `${FRAMES_DIR}/${frame}.html`
  const html = await readProjectFile(dir, file)
  if (html === null) throw new Error('That frame is gone.')
  const m = opens(html, name)[index]
  if (!m || m.index === undefined) throw new Error('That component isn’t in the frame any more.')
  let rest = m[1].replace(new RegExp(`\\s${attr}\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+)`, 'i'), '')
  if (value !== null)
    rest = rest.replace(/\s*\/?\s*$/, (end) => ` ${attr}="${escHtml(value)}"${end}`)
  const tag = `<c-${name}${rest}>`
  await writeProjectFile(
    dir,
    file,
    html.slice(0, m.index) + tag + html.slice(m.index + m[0].length)
  )
}

/** Replaces the nth c-<name> in a frame with plain HTML (Detach). */
export async function detachInstance(
  dir: string,
  frame: string,
  name: string,
  index: number,
  plain: string
): Promise<void> {
  if (!NAME.test(name)) throw new Error('That is not a component.')
  const file = `${FRAMES_DIR}/${frame}.html`
  const html = await readProjectFile(dir, file)
  if (html === null) throw new Error('That frame is gone.')
  const m = opens(html, name)[index]
  if (!m || m.index === undefined) throw new Error('That component isn’t in the frame any more.')
  const close = `</c-${name}>`
  const end = html.toLowerCase().indexOf(close, m.index + m[0].length)
  const stop = /\/\s*>$/.test(m[0]) || end < 0 ? m.index + m[0].length : end + close.length
  await writeProjectFile(dir, file, html.slice(0, m.index) + plain + html.slice(stop))
}

/* ---------- component changes that aren't on the site yet ---------- */

/** Each component file as it was when the board and the site last matched. */
const COMPONENTS_BASE = '.forge/artifacts/components.base.json'

export interface ComponentChange {
  name: string
  title: string
  change: 'added' | 'changed' | 'removed'
  source?: string
}

async function componentFiles(dir: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  for (const e of await readProjectDir(dir, COMPONENTS_DIR).catch(() => [])) {
    if (!e.isFile() || !e.name.endsWith('.html')) continue
    const html = await readProjectFile(dir, `${COMPONENTS_DIR}/${e.name}`)
    if (html !== null) out[e.name.slice(0, -5)] = html
  }
  return out
}

/**
 * Components added, changed or removed on the board since the board and the site last
 * matched. The first time components are seen, they're taken as the site's (nothing to apply).
 */
export async function componentChanges(dir: string): Promise<ComponentChange[]> {
  const now = await componentFiles(dir)
  const raw = await readProjectFile(dir, COMPONENTS_BASE)
  const base = ((): Record<string, string> | null => {
    try {
      return raw ? (JSON.parse(raw) as Record<string, string>) : null
    } catch {
      return null
    }
  })()
  if (!base) {
    if (Object.keys(now).length) await writeProjectFile(dir, COMPONENTS_BASE, JSON.stringify(now))
    return []
  }
  const info = (name: string, html: string): Pick<ComponentChange, 'title' | 'source'> => {
    const c = parseComponent(name, html)
    return { title: c?.title ?? name, ...(c?.source ? { source: c.source } : {}) }
  }
  const out: ComponentChange[] = []
  for (const [name, html] of Object.entries(now))
    if (base[name] === undefined) out.push({ name, change: 'added', ...info(name, html) })
    else if (base[name] !== html) out.push({ name, change: 'changed', ...info(name, html) })
  for (const [name, html] of Object.entries(base))
    if (now[name] === undefined) out.push({ name, change: 'removed', ...info(name, html) })
  return out
}

/** The board's components and the site match now (pulled from or applied to the site). */
export async function componentsSynced(dir: string): Promise<void> {
  await writeProjectFile(dir, COMPONENTS_BASE, JSON.stringify(await componentFiles(dir)))
}
