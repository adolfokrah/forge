import { stat } from 'fs/promises'
import {
  projectPath,
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'
import {
  NAME,
  SHEET_PREFIX,
  escHtml,
  opens,
  parseComponent,
  sheetHtml,
  type Component
} from './component-model'

// Components for Artifacts: reusable pieces of a sketch (buttons, cards, headers…), each
// a plain HTML file in .forge/artifacts/components/<name>.html with one <template> per
// variant and {placeholders} for its properties. Forge turns them into custom elements
// (<c-button variant="secondary" label="Buy">) that every frame can use, and redraws
// every instance when a component changes. The AI only ever writes plain HTML.

export const COMPONENTS_DIR = '.forge/artifacts/components'
const FRAMES_DIR = '.forge/artifacts/frames'
export {
  SHEET_PREFIX,
  componentsIn,
  parseComponent,
  registry,
  sheetHtml,
  type Component
} from './component-model'
export { componentsScript } from './component-script'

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

/* ---------- the Components page: one sheet per component, written by Forge ---------- */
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
