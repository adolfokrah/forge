import type { AgentStep } from '@shared/models'

// How a reply's steps read in the chat: file changes gather into one "Edited N files"
// card, every other step is a faint line with an icon for its kind.

/** One changed file in the "Edited N files" card, its edits added together. */
export interface FileEdit {
  path: string
  added: number
  removed: number
  /** The newest peek at the code, shown when the row is opened. */
  preview: string | null
}

/** Whether a step changed a file (it carries line counts). */
export function isFileEdit(step: AgentStep): boolean {
  return step.added !== undefined || step.removed !== undefined
}

/** The files a reply changed, one row per file, with the totals. */
export function fileEdits(steps: AgentStep[]): {
  files: FileEdit[]
  added: number
  removed: number
} {
  const byPath = new Map<string, FileEdit>()
  for (const s of steps.filter(isFileEdit)) {
    const path = s.detail ?? s.label
    const row = byPath.get(path) ?? { path, added: 0, removed: 0, preview: null }
    row.added += s.added ?? 0
    row.removed += s.removed ?? 0
    row.preview = s.preview ?? row.preview
    byPath.set(path, row)
  }
  const files = [...byPath.values()]
  return {
    files,
    added: files.reduce((n, f) => n + f.added, 0),
    removed: files.reduce((n, f) => n + f.removed, 0)
  }
}

/** "+48 −21", "+14" or "−3": a change's line counts, leaving out a zero side. */
export function lineCounts(added: number, removed: number): string {
  return [added ? `+${added}` : '', removed ? `−${removed}` : ''].filter(Boolean).join(' ')
}

// First match wins: the step labels are written in main (agents/claude/describe.ts,
// browser/labels.ts and the Codex and ACP equivalents).
const KINDS: [RegExp, string][] = [
  [
    /preview|phone layout|desktop layout|^opened \/|^(clicked|scrolled|pressed|filled in|went back|reloaded)\b/i,
    'device-desktop'
  ],
  [/web|https?:|\.(com|org|net|io|dev|app|site)\b|^opened\b/i, 'globe'],
  [/^(ran|added a package|checked the saved)/i, 'terminal'],
  [/^searched/i, 'search'],
  [/^planned/i, 'checklist'],
  [/^followed|skill/i, 'book'],
  [/^downloaded/i, 'cloud-download'],
  [/^(made|generated|asked a helper)/i, 'sparkle'],
  [/attach|photo|image|picture/i, 'file-media'],
  [/^looked at/i, 'eye']
]

/** The icon (an <Icon> name) for a step, from what its label says it did. */
export function stepIcon(label: string): string {
  return KINDS.find(([re]) => re.test(label))?.[1] ?? 'sparkle'
}
