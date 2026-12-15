import type { editor } from 'monaco-editor'

/** The design's colours the editor uses (theme.css tokens), as hex. */
export interface EditorColors {
  ink: string
  ink3: string
  line: string
  paper: string
  muted: string
  faint: string
  dim: string
  brand: string
}

/** A token's colour for a Monaco rule: hex without the #. */
const fg = (hex: string): string => hex.replace('#', '')

/**
 * The Code tab's Monaco theme from the design tokens (frames split-code: .code): ink
 * background, dim line numbers, muted text, paper keywords and tags, brand strings.
 */
export function editorTheme(c: EditorColors, dark: boolean): editor.IStandaloneThemeData {
  return {
    base: dark ? 'vs-dark' : 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: fg(c.muted) },
      { token: 'identifier', foreground: fg(c.muted) },
      { token: 'delimiter', foreground: fg(c.muted) },
      { token: 'keyword', foreground: fg(c.paper) },
      { token: 'tag', foreground: fg(c.paper) },
      { token: 'type.identifier', foreground: fg(c.paper) },
      { token: 'string', foreground: fg(c.brand) },
      { token: 'attribute.value', foreground: fg(c.brand) },
      { token: 'number', foreground: fg(c.brand) },
      { token: 'comment', foreground: fg(c.faint) }
    ],
    colors: {
      'editor.background': c.ink,
      'editor.foreground': c.muted,
      'editorGutter.background': c.ink,
      'editorLineNumber.foreground': c.dim,
      'editorLineNumber.activeForeground': c.faint,
      'editor.lineHighlightBackground': `${c.ink3}00`,
      'editor.lineHighlightBorder': `${c.ink3}00`,
      'editorIndentGuide.background1': c.line,
      // Brackets in the text colour, not rainbow.
      ...Object.fromEntries(
        [1, 2, 3, 4, 5, 6].map((n) => [`editorBracketHighlight.foreground${n}`, c.muted])
      ),
      'editor.selectionBackground': `${c.brand}40`,
      // Changed lines (markerDecoration's rangeHighlight): brand at 10%.
      'editor.rangeHighlightBackground': `${c.brand}1a`,
      'editorWidget.background': c.ink,
      'editorWidget.border': c.line
    }
  }
}

/** A CSS hex colour as Monaco wants it, #rrggbb ("#fff" grows to "#ffffff"); black if not hex. */
export function toHex6(value: string): string {
  const v = value.trim().toLowerCase()
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${[...v.slice(1)].map((c) => c + c).join('')}`
  if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(v)) return v.slice(0, 7)
  return '#000000'
}

/** Reads the editor's colours from the page's current theme. */
export function readEditorColors(style: CSSStyleDeclaration): EditorColors {
  const v = (name: string): string => toHex6(style.getPropertyValue(name))
  return {
    ink: v('--ink'),
    ink3: v('--ink-3'),
    line: v('--line'),
    paper: v('--paper'),
    muted: v('--text-muted'),
    faint: v('--text-faint'),
    dim: v('--text-dim'),
    brand: v('--brand')
  }
}
