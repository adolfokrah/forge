import { relative, isAbsolute } from 'path'
import type { AgentStep } from '@shared/models'
import { browserLabel } from '../../browser/labels'
import { describeFile } from '../claude/describe'

// How Codex's items (commands, file changes, tool calls) read as chat steps.

/** One item Codex starts or completes during a turn. */
export interface Item {
  type: string
  id: string
  text?: string
  command?: string
  status?: string
  exitCode?: number | null
  changes?: { path: string; kind: unknown; diff: string }[]
  server?: string
  tool?: string
  /** An MCP tool call's arguments. */
  arguments?: unknown
  query?: string
  prompt?: string | null
  aggregatedOutput?: string | null
  /** Where Codex saved an image it generated. */
  savedPath?: string
}

const PREVIEW_LINES = 14

/** Line counts and a short peek at the new code, from a file change's diff. */
export function countDiff(diff: string): {
  added: number
  removed: number
  preview: string | null
} {
  const lines = diff.split('\n')
  const isHeader = (l: string): boolean => l.startsWith('+++') || l.startsWith('---')
  const added = lines.filter((l) => l.startsWith('+') && !isHeader(l))
  const removed = lines.filter((l) => l.startsWith('-') && !isHeader(l))
  const preview = added
    .slice(0, PREVIEW_LINES)
    .map((l) => l.slice(1))
    .join('\n')
  // A brand-new file may come as plain content, not a diff.
  if (!added.length && !removed.length && diff.trim())
    return { added: lines.length, removed: 0, preview: lines.slice(0, PREVIEW_LINES).join('\n') }
  return { added: added.length, removed: removed.length, preview: preview || null }
}

/** A command, in words for non-developers. */
export function describeCommand(cmd: string): string {
  if (/\b(pnpm|npm|yarn|bun)\s+(add|install|i)\b/.test(cmd)) return 'Added a package'
  if (/\b(rg|grep|find|ls|cat|sed -n|head|tail)\b/.test(cmd)) return 'Looked through the project'
  if (/\bgit\b/.test(cmd)) return 'Checked the saved versions'
  return 'Ran a command'
}

/** Steps shown for an item Codex starts. Exported for tests. */
export function stepsForItem(item: Item, cwd: string): AgentStep[] {
  const rel = (p: string): string => (isAbsolute(p) ? relative(cwd, p) : p)
  switch (item.type) {
    case 'commandExecution':
      return [
        {
          id: item.id,
          label: describeCommand(item.command ?? ''),
          detail: item.command ?? null,
          state: 'running'
        }
      ]
    case 'fileChange':
      return (item.changes ?? []).map((c, i) => {
        const kind = JSON.stringify(c.kind)
        const verb = kind.includes('add')
          ? 'Created'
          : kind.includes('delete')
            ? 'Removed'
            : 'Updated'
        return {
          id: i === 0 ? item.id : `${item.id}:${i}`,
          label: `${verb} ${describeFile(rel(c.path))}`,
          detail: rel(c.path),
          state: 'running',
          ...countDiff(c.diff ?? '')
        }
      })
    case 'mcpToolCall':
      return [
        {
          id: item.id,
          label:
            browserLabel(item.server, item.tool ?? '', item.arguments) ??
            `Used ${item.tool ?? 'a tool'}`,
          detail: item.server === 'forge-browser' ? null : (item.server ?? null),
          state: 'running'
        }
      ]
    case 'webSearch':
      return [
        { id: item.id, label: 'Searched the web', detail: item.query || null, state: 'running' }
      ]
    case 'imageGeneration':
      return [{ id: item.id, label: 'Made an image', detail: null, state: 'running' }]
    case 'collabAgentToolCall':
      return [
        {
          id: item.id,
          label: 'Asked a helper',
          detail: item.prompt?.slice(0, 400) ?? null,
          state: 'running'
        }
      ]
    default:
      return []
  }
}

/** Whether a completed item worked. */
export function itemOk(item: Item): boolean {
  if (item.type === 'commandExecution') return item.exitCode === 0 || item.status === 'completed'
  return !/fail|declin|error/i.test(item.status ?? '')
}

const OUTPUT_LINES = 40
/** The last lines of a command's output, as shown under its step. */
export const tail = (s: string): string => s.trimEnd().split('\n').slice(-OUTPUT_LINES).join('\n')
