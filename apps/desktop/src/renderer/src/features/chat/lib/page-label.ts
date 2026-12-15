const words = (s: string): string => {
  const t = decodeURIComponent(s).replace(/[-_]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** A page's name on its card: "Home", "About", "Menu · Hot drinks" for a section. */
export function pageLabel(path: string): string {
  const [page, section] = path.split('#')
  const last = page.split('/').filter(Boolean).pop()
  const name = last ? words(last) : 'Home'
  return section ? `${name} · ${words(section)}` : name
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
