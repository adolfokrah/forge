import type { AgentStep } from '@shared/models'
import type { IconName } from '@renderer/lib/icons'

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

// First match wins: the step labels are written in main (agents/claude/describe.ts,
// browser/labels.ts and the Codex and ACP equivalents).
const KINDS: [RegExp, IconName][] = [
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
export function stepIcon(label: string): IconName {
  return KINDS.find(([re]) => re.test(label))?.[1] ?? 'sparkle'
}

/**
 * Whether a failed action shows as a failure (red) or quietly: AIs try things, see them
 * fail and carry on another way. Red only for the reply's last action when the reply
 * itself failed; every other failed action is a dead end it moved past.
 */
export function failureIsLoud(
  steps: AgentStep[],
  index: number,
  lastPart: boolean,
  replyFailed: boolean
): boolean {
  return steps[index]?.state === 'failed' && replyFailed && lastPart && index === steps.length - 1
}
