// Reading and converting the values of the site style's variables (the Site style editor).

/** The units a size can be switched to. */
export const SIZE_UNITS = ['px', 'rem', 'em', '%', 'vw', 'ch'] as const

/** A colour as #rrggbb for the colour picker, or null when it isn't a hex colour. */
export function toHex(value: string): string | null {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value
  if (/^#[0-9a-f]{3}$/i.test(value)) return '#' + value.slice(1).replace(/./g, (c) => c + c)
  return null
}

/** A size split into its number and unit ('' for none), or null when it isn't a plain size. */
export function splitSize(value: string): { n: string; unit: string } | null {
  const m = /^(-?\d*\.?\d+)(px|rem|em|%|vw|vh|ch)?$/.exec(value)
  return m ? { n: m[1], unit: m[2] ?? '' } : null
}

/** A size in another unit: px, rem and em convert (16px = 1rem), so it stays the same size. */
export function convertSize(n: number, from: string, to: string): string {
  const px = from === 'rem' || from === 'em' ? n * 16 : n
  const next =
    (from === 'px' || from === 'rem' || from === 'em') &&
    (to === 'px' || to === 'rem' || to === 'em')
      ? to === 'px'
        ? Math.round(px)
        : Math.round((px / 16) * 1000) / 1000
      : n
  return `${next}${to}`
}

/** The font family a font stack starts with. */
export const firstFont = (value: string): string => /^["']?([^"',]+)/.exec(value)?.[1]?.trim() ?? ''
