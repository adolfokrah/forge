import { FONTS } from '@shared/fonts'

// The site's style sheet as text: its variables. Pure: no files.

export interface StyleVar {
  name: string
  value: string
  /** The comment after it in style.css, if any ("page", "body copy"). */
  note: string
  kind: 'colour' | 'font' | 'size'
}

export const GOOGLE_FONTS = FONTS.map((f) => f.family)
export const VAR_NAME = /^--[a-z0-9-]{1,40}$/i
export const COLOUR = /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla|oklch|oklab|color)\(.*\))$/i

/** The first `:root { … }` block of style.css: where it starts and ends. */
export function rootBlock(css: string): { start: number; end: number } | null {
  const m = /:root\s*\{/.exec(css)
  if (!m) return null
  const end = css.indexOf('}', m.index)
  return end < 0 ? null : { start: m.index + m[0].length, end }
}

export interface StyleChange {
  name: string
  /** Empty for a variable that's new. */
  before: string
  after: string
}

/** Variables of a style sheet's first `:root` block, by name. */
export function varsOf(css: string): Map<string, string> {
  const block = rootBlock(css)
  const out = new Map<string, string>()
  if (!block) return out
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi
  for (let m, body = css.slice(block.start, block.end); (m = re.exec(body));)
    out.set(m[1], m[2].trim())
  return out
}
