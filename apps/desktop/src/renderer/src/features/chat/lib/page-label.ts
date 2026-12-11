/** "Home page", "/menu", or "Home page · pricing" for a section. */
export function pageLabel(path: string): string {
  const [page, section] = path.split('#')
  const name = !page || page === '/' ? 'Home page' : page
  return section ? `${name} · ${decodeURIComponent(section).replace(/[-_]+/g, ' ')}` : name
}

/** A short name for a card's saved picture: the same reply and page give the same name. */
export function shotKey(...parts: string[]): string {
  let a = 0x811c9dc5,
    b = 0x9e3779b9
  for (const ch of parts.join('\u0000')) {
    const c = ch.codePointAt(0)!
    a = Math.imul(a ^ c, 0x01000193) >>> 0
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0
  }
  return a.toString(36).padStart(7, '0') + b.toString(36).padStart(7, '0')
}
