// Components as data: reading a component file and the sheet that shows it. Pure: no files.

export const NAME = /^[a-z][a-z0-9-]{0,40}$/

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

export const SHEET_PREFIX = 'cmp-'
export const escHtml = (s: string): string =>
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

/** The opening tags of every c-<name> in a frame, in order. */
export function opens(html: string, name: string): RegExpMatchArray[] {
  return [...html.matchAll(new RegExp(`<c-${name}\\b([^>]*)>`, 'gi'))]
}

/** Which components a frame uses (for the brief and "used in"). */
export function componentsIn(html: string): string[] {
  return [...new Set([...html.matchAll(/<c-([a-z][a-z0-9-]*)\b/gi)].map((m) => m[1].toLowerCase()))]
}
