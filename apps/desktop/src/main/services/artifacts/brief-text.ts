import type { StyleChange } from './style-css'

// The brief's sections about the site's style. Pure: no files.

/**
 * Style changes the person chose not to apply yet: the page is built with the site's
 * current look, so it matches the rest of the site.
 */
export function keepSection(changes: StyleChange[]): string[] {
  if (!changes.length) return []
  return [
    '',
    '## Site style: keep the site’s current look',
    '',
    'The board’s style has changes that are not on the site yet, and the person chose not to apply them now. Build with the project’s current design tokens, so this page matches the rest of the site. Where the frame shows a changed value, use the site’s value instead:',
    '',
    ...changes.map(
      (c) =>
        `- \`${c.name}\`: use the site’s \`${c.before || '(no such token: leave it out)'}\`, not the board’s \`${c.after}\``
    )
  ]
}

/** The brief's section about style changes to carry across the whole site. */
export function styleSection(changes: StyleChange[]): string[] {
  if (!changes.length) return []
  return [
    '',
    '## Site style changes to apply across the whole site',
    '',
    'The person changed the site’s style on the Design board. Apply these to the project’s own design tokens so every page follows, not only the page you build:',
    '',
    ...changes.map(
      (c) => `- \`${c.name}\`: ${c.before ? `\`${c.before}\` → ` : 'new: '}\`${c.after}\``
    ),
    '',
    'Find where this project keeps its look, whatever the framework: a Tailwind theme (`@theme` in CSS or `tailwind.config`), CSS variables in a global stylesheet, a theme file (MUI, Chakra, styled-components), SCSS variables, or plain CSS. Change the values there (map each variable to the matching token by meaning: `--brand` is the brand or primary colour, `--r-btn` the button radius, `--font` the body font), including a font’s import. Then look for the same values written out by hand in components and change them too. Don’t restyle anything else.'
  ]
}

/** A board component a frame to build uses, and the variants the frames use of it. */
export interface UsedComponent {
  name: string
  title: string
  source?: string
  variants: string[]
}

/**
 * The brief's section about the board components the frames use (<c-name variant="…">):
 * build each as the project's real component, never paste the frame's markup for it.
 */
export function componentsSection(used: UsedComponent[], forVideo = false): string[] {
  if (!used.length) return []
  return [
    '',
    '## Components it uses',
    '',
    'The frames use these components from the Design board (`<c-name variant="…" prop="…">`). Each one’s file defines its variants, properties and look:',
    '',
    ...used.map(
      (c) =>
        `- **${c.title}** (\`c-${c.name}\`): \`.forge/artifacts/components/${c.name}.html\`${c.source ? `; in the site: \`${c.source}\`` : '; not in the site yet'}${c.variants.length ? `; variants used: ${c.variants.join(', ')}` : ''}`
    ),
    '',
    forVideo
      ? 'A video can’t load the board’s components: read each one’s file and draw it in the video exactly as the frame shows it (the same variant and properties), with its markup and styles copied into the video.'
      : 'Use the project’s real component for each (its file in the site, or the matching one), with the same variant and properties as in the frame. One that isn’t in the site yet: create it once in the project’s components folder, matching its board file (variants, properties, look), and use it here. Never paste a component’s markup from the frame.'
  ]
}
