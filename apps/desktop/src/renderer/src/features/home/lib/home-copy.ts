import type { HarnessInfo, ModelOption } from '@shared/models'
import { harnessById } from '@renderer/lib/harness-info'

/** The model's short name: "Claude · Default (Opus 5.5)" → "Opus 5.5", "Claude Opus 5.5" → "Opus 5.5". */
export function shortModelName(label: string): string {
  const inner = label.match(/\(([^)]+)\)\s*$/)?.[1]
  if (inner) return inner
  return label.replace(/^(Claude|GPT|Gemini|DeepSeek)(\s*·)?\s+/i, '').trim() || label
}

/** The line at the top of Home: "Opus 5.5 · your Claude plan". Empty before a model is known. */
export function planLine(
  model: Pick<ModelOption, 'label' | 'agent'> | null,
  harnesses: HarnessInfo[]
): string {
  if (!model) return ''
  const bills = harnessById(harnesses, model.agent)?.meta.bills
  return bills ? `${shortModelName(model.label)} · ${bills}` : shortModelName(model.label)
}

/** A folder path with the person's home folder written as "~": "/Users/ama/Forge Projects/x" → "~/Forge Projects/x". */
export function shortPath(path: string): string {
  const unix = path.match(/^\/(?:Users|home)\/[^/]+(\/.*)?$/)
  if (unix) return `~${unix[1] ?? ''}`
  const win = path.match(/^[A-Za-z]:\\Users\\[^\\]+(\\.*)?$/)
  if (win) return `~${win[1] ?? ''}`
  return path
}

/** When a project last changed, by day: "Today", "Yesterday", "3d ago", "2w ago", then "Mar 4". */
export function dayAgo(iso: string, now = new Date()): string {
  const then = new Date(iso)
  const day = (d: Date): number => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((day(now) - day(then)) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 35) return `${Math.floor(days / 7)}w ago`
  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

/** The source picker's label ("New project", a folder's name or a repository) and where it points. */
export function sourceLabel(
  source:
    { kind: 'folder'; path: string; name: string } | { kind: 'github'; fullName: string } | null
): { label: string; where: string | null } {
  if (!source) return { label: 'New project', where: null }
  if (source.kind === 'folder') return { label: source.name, where: source.path }
  return { label: source.fullName, where: source.fullName }
}
