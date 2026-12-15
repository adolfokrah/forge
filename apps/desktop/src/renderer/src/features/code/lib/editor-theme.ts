import type { editor } from 'monaco-editor'
import { DARK_SYNTAX, LIGHT_SYNTAX } from './syntax-colors'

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

/**
 * The Code tab's Monaco theme: the design's ink background, gutter and selection, with
 * VS Code's own syntax colours (syntax-colors.ts) and coloured bracket pairs.
 */
export function editorTheme(c: EditorColors, dark: boolean): editor.IStandaloneThemeData {
  const s = dark ? DARK_SYNTAX : LIGHT_SYNTAX
  return {
    base: dark ? 'vs-dark' : 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: s.text },
      { token: 'identifier', foreground: s.variable },
      { token: 'delimiter', foreground: s.delimiter },
      { token: 'keyword', foreground: s.keyword },
      { token: 'type', foreground: s.type },
      { token: 'type.identifier', foreground: s.type },
      { token: 'string', foreground: s.string },
      { token: 'string.escape', foreground: s.regexp },
      { token: 'number', foreground: s.number },
      { token: 'regexp', foreground: s.regexp },
      { token: 'comment', foreground: s.comment, fontStyle: 'italic' },
      { token: 'tag', foreground: s.tag },
      { token: 'metatag', foreground: s.tag },
      { token: 'attribute.name', foreground: s.attribute },
      { token: 'attribute.value', foreground: s.string },
      { token: 'variable', foreground: s.variable },
      { token: 'key', foreground: s.variable },
      { token: 'string.key.json', foreground: s.variable },
      { token: 'string.value.json', foreground: s.string }
    ],
    colors: {
      'editor.background': c.ink,
      'editor.foreground': `#${s.text}`,
      'editorGutter.background': c.ink,
      'editorLineNumber.foreground': c.dim,
      'editorLineNumber.activeForeground': c.faint,
      'editor.lineHighlightBackground': `${c.ink3}80`,
      'editor.lineHighlightBorder': `${c.ink3}00`,
      'editorIndentGuide.background1': c.line,
      'editorIndentGuide.activeBackground1': c.dim,
      'editorBracketMatch.background': `${c.brand}26`,
      'editorBracketMatch.border': `${c.brand}80`,
      ...Object.fromEntries(
        [1, 2, 3, 4, 5, 6].map((n) => [
          `editorBracketHighlight.foreground${n}`,
          `#${s.brackets[(n - 1) % 3]}`
        ])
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
