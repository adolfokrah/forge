import type { ChangeBase } from '@shared/models'
import type { Marker } from '@renderer/lib/line-diff'

const LANGUAGES: Record<string, string> = {
  tsx: 'TypeScript · React',
  ts: 'TypeScript',
  jsx: 'JavaScript · React',
  js: 'JavaScript',
  mjs: 'JavaScript',
  css: 'CSS',
  html: 'HTML',
  json: 'JSON',
  md: 'Markdown',
  svg: 'SVG',
  yml: 'YAML',
  yaml: 'YAML'
}

/** The editor footer's language, from the file's extension ("TypeScript · React"). */
export function languageLabel(path: string): string {
  return LANGUAGES[path.split('.').pop()?.toLowerCase() ?? ''] ?? 'Plain text'
}

/** "20–21" or "20" for one marker. */
const range = (m: Marker): string => (m.end > m.start ? `${m.start}–${m.end}` : `${m.start}`)

/**
 * The editor's change hint ("Changed by the AI · lines 20–21"), or null when the file
 * hasn't changed since the base. Deleted-only spots have no lines left to point at.
 */
export function changeHint(markers: Marker[], base: ChangeBase): string | null {
  if (!markers.length) return null
  const who = base === 'reply' ? 'Changed by the AI' : 'Changed since the last saved version'
  const shown = markers.filter((m) => m.kind !== 'deleted')
  if (!shown.length) return `${who} · lines removed`
  const one = shown.length === 1 && shown[0].end === shown[0].start
  const lines = shown.slice(0, 2).map(range).join(', ') + (shown.length > 2 ? '…' : '')
  return `${who} · ${one ? 'line' : 'lines'} ${lines}`
}

/**
 * How a marker shows in the editor, in git's standard colours (app.css .git-*): added
 * lines green, modified lines blue, each a gutter bar and a faint tint; deleted lines a
 * red wedge. Monaco strips anything but letters, digits, - and _ from class names, so
 * only plain ones work.
 */
export function markerDecoration(m: Marker): {
  className?: string
  linesDecorationsClassName: string
} {
  if (m.kind === 'deleted') return { linesDecorationsClassName: 'git-gutter-deleted' }
  return { className: `git-line-${m.kind}`, linesDecorationsClassName: `git-gutter-${m.kind}` }
}
