// Fonts the Artifacts style editor offers: all on Google Fonts, with the fallback stack
// each kind of face gets in style.css.

export const FONTS: { family: string; kind: 'sans' | 'serif' | 'display' | 'mono' }[] = [
  { family: 'Inter', kind: 'sans' },
  { family: 'Geist', kind: 'sans' },
  { family: 'Manrope', kind: 'sans' },
  { family: 'DM Sans', kind: 'sans' },
  { family: 'Plus Jakarta Sans', kind: 'sans' },
  { family: 'Outfit', kind: 'sans' },
  { family: 'Sora', kind: 'sans' },
  { family: 'Space Grotesk', kind: 'sans' },
  { family: 'Archivo', kind: 'sans' },
  { family: 'Schibsted Grotesk', kind: 'sans' },
  { family: 'Instrument Sans', kind: 'sans' },
  { family: 'Work Sans', kind: 'sans' },
  { family: 'Poppins', kind: 'sans' },
  { family: 'Montserrat', kind: 'sans' },
  { family: 'Syne', kind: 'display' },
  { family: 'Anton', kind: 'display' },
  { family: 'Bebas Neue', kind: 'display' },
  { family: 'Oswald', kind: 'display' },
  { family: 'Big Shoulders Display', kind: 'display' },
  { family: 'Fraunces', kind: 'serif' },
  { family: 'Instrument Serif', kind: 'serif' },
  { family: 'Playfair Display', kind: 'serif' },
  { family: 'Cormorant Garamond', kind: 'serif' },
  { family: 'Bodoni Moda', kind: 'serif' },
  { family: 'DM Serif Display', kind: 'serif' },
  { family: 'Libre Baskerville', kind: 'serif' },
  { family: 'Lora', kind: 'serif' },
  { family: 'Newsreader', kind: 'serif' },
  { family: 'Geist Mono', kind: 'mono' },
  { family: 'JetBrains Mono', kind: 'mono' },
  { family: 'IBM Plex Mono', kind: 'mono' },
  { family: 'Space Mono', kind: 'mono' },
  { family: 'DM Mono', kind: 'mono' }
]

/** A font-family value for style.css: the face, then a fallback of its kind. */
export function fontStack(family: string): string {
  const kind = FONTS.find((f) => f.family === family)?.kind ?? 'sans'
  const fallback =
    kind === 'serif'
      ? 'Georgia, serif'
      : kind === 'mono'
        ? 'ui-monospace, monospace'
        : 'ui-sans-serif, system-ui, sans-serif'
  return `"${family}", ${fallback}`
}
