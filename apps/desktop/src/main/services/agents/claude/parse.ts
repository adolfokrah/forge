import { browserLabel } from '../../browser/labels'
import { basename, relative, isAbsolute } from 'path'
import type { AgentEvent, TodoItem } from '@shared/models'

// Turns `claude -p --output-format stream-json --include-partial-messages` lines
// into Forge AgentEvents. Text comes from the partial deltas; finished assistant
// messages are only read for tool calls, so text is never shown twice.

/** Friendly names for the files a starter project is made of. */
export function describeFile(path: string): string {
  if (path.includes('.forge/attachments')) return 'your attachment'
  if (/(^|\/)(pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb?)$/.test(path))
    return 'the list of installed packages'
  if (/(^|\/)\.gitignore$/.test(path)) return 'the list of files kept out of GitHub'
  if (/(^|\/)AGENTS\.md$|(^|\/)CLAUDE\.md$/.test(path)) return 'the notes for the AI'
  if (/\.claude\/skills\//.test(path)) return 'a skill'
  if (/(^|\/)vite\.config\./.test(path)) return 'the build settings'
  if (/(^|\/)tsconfig.*\.json$/.test(path)) return 'the code settings'
  const name = basename(path)
  if (/^App\.(t|j)sx?$/.test(name)) return 'the page layout'
  if (/\.css$/.test(name)) return 'the styles'
  if (name === 'index.html') return 'the page title'
  if (name === 'package.json') return 'the project settings'
  const stem = name.replace(/\.[^.]+$/, '')
  if (/^[A-Z]/.test(stem) && /\.(t|j)sx$/.test(name))
    return `the ${stem.replace(/([a-z])([A-Z])/g, '$1 $2')} section`
  return stem
}

function describeCommand(cmd: string): string {
  if (/\b(pnpm|npm|yarn|bun)\s+(add|install|i)\b/.test(cmd)) return 'Added a package'
  if (/\bgit\b/.test(cmd)) return 'Checked the saved versions'
  return 'Ran a command'
}

const PREVIEW_LINES = 14

const lineCount = (s: unknown): number => (typeof s === 'string' && s ? s.split('\n').length : 0)
const firstLines = (s: unknown): string | null =>
  typeof s === 'string' && s ? s.split('\n').slice(0, PREVIEW_LINES).join('\n') : null

/** Line counts and a short peek at the new code, for steps that change a file. */
export function describeChange(
  name: string,
  input: Record<string, unknown>
): { added?: number; removed?: number; preview?: string | null } {
  if (name === 'Write')
    return { added: lineCount(input.content), removed: 0, preview: firstLines(input.content) }
  if (name === 'Edit')
    return {
      added: lineCount(input.new_string),
      removed: lineCount(input.old_string),
      preview: firstLines(input.new_string)
    }
  if (name === 'MultiEdit' && Array.isArray(input.edits)) {
    const edits = input.edits as { old_string?: string; new_string?: string }[]
    return {
      added: edits.reduce((n, e) => n + lineCount(e.new_string), 0),
      removed: edits.reduce((n, e) => n + lineCount(e.old_string), 0),
      preview: firstLines(edits.map((e) => e.new_string ?? '').join('\n…\n'))
    }
  }
  return {}
}

export function describeTool(
  name: string,
  input: Record<string, unknown>,
  cwd: string
): { label: string; detail: string | null } {
  const file = typeof input.file_path === 'string' ? input.file_path : null
  const detail = file ? (isAbsolute(file) ? relative(cwd, file) : file) : null
  switch (name) {
    case 'Read':
      return { label: `Looked at ${describeFile(file ?? '')}`, detail }
    case 'Write':
      return { label: `Created ${describeFile(file ?? '')}`, detail }
    case 'Edit':
    case 'MultiEdit':
    case 'NotebookEdit':
      return { label: `Updated ${describeFile(file ?? '')}`, detail }
    case 'Bash': {
      const cmd = String(input.command ?? '')
      return { label: describeCommand(cmd), detail: cmd }
    }
    case 'Glob':
    case 'Grep':
    case 'LS':
      return {
        label: 'Searched the project',
        detail: String(input.pattern ?? input.path ?? '') || null
      }
    case 'TodoWrite':
      return { label: 'Planned the steps', detail: null }
    case 'WebSearch':
      return { label: 'Searched the web', detail: String(input.query ?? '') || null }
    case 'WebFetch':
      return { label: 'Read a web page', detail: String(input.url ?? '') || null }
    case 'Task':
    case 'Agent':
      return {
        label: input.description
          ? `Asked a helper: ${String(input.description)}`
          : 'Asked a helper',
        detail: typeof input.prompt === 'string' ? input.prompt.slice(0, 400) : null
      }
    case 'Skill': {
      // Plugin skills arrive as "<plugin>:<skill>" (forge:forge-design, forge-neon:forge-neon).
      const skill = String(input.skill ?? input.name ?? '').replace(/^[\w-]+:/, '')
      const forge: Record<string, string> = {
        'forge-design': 'Followed the design guide',
        'forge-copy': 'Followed the writing guide',
        'forge-app-ui': 'Followed the app design guide',
        'forge-review': 'Checked the work against the quality list',
        'forge-server': 'Followed the server guide',
        'forge-styles': 'Followed the site style guide',
        'forge-components': 'Followed the components guide',
        'forge-neon': 'Followed the Neon database guide',
        'forge-neon-storage': 'Followed the Neon file storage guide',
        'neon-auth': 'Followed the Neon sign-in guide',
        'neon-postgres': 'Followed the Neon Postgres guide',
        'neon-object-storage': 'Followed the Neon storage guide',
        'forge-cashiar': 'Followed the Cashiar guide'
      }
      return { label: forge[skill] ?? `Used the ${skill} skill`, detail: null }
    }
    default: {
      const [, server, tool] = name.match(/^mcp__([^_]+(?:-[^_]+)*)__(.+)$/) ?? []
      const preview = browserLabel(server, tool ?? '', input)
      if (preview) return { label: preview, detail: null }
      return { label: `Used ${name.replace(/^mcp__/, '').replace(/__/g, ' ')}`, detail: null }
    }
  }
}

interface StreamLine {
  type?: string
  subtype?: string
  session_id?: string
  is_error?: boolean
  result?: string
  event?: { type?: string; delta?: { type?: string; text?: string; thinking?: string } }
  message?: { content?: unknown }
}

type Block = {
  type?: string
  id?: string
  name?: string
  input?: Record<string, unknown>
  tool_use_id?: string
  is_error?: boolean
  content?: unknown
}

/** Tools Forge shows as cards or lists instead of step rows. */
const NOT_STEPS = new Set(['AskUserQuestion', 'ExitPlanMode', 'EnterPlanMode', 'TodoWrite'])
const OUTPUT_TOOLS = new Set(['Bash'])
const OUTPUT_LINES = 40

function resultText(content: unknown): string {
  if (typeof content === 'string') return content
  if (Array.isArray(content))
    return content
      .map((c: { type?: string; text?: string }) => (c?.type === 'text' ? (c.text ?? '') : ''))
      .join('\n')
  return ''
}

function todos(input: Record<string, unknown>): AgentEvent | null {
  if (!Array.isArray(input.todos)) return null
  const items = (input.todos as { content?: string; activeForm?: string; status?: string }[])
    .filter((t) => typeof t?.content === 'string')
    .map((t) => ({
      text: t.content!,
      status: (t.status === 'completed' || t.status === 'in_progress'
        ? t.status
        : 'pending') as TodoItem['status']
    }))
  return { type: 'todos', items }
}

/**
 * A parser for one run. It remembers which tool calls became steps, so results
 * of hidden tools are dropped and command output reaches the right step.
 */
export function createClaudeParser(cwd: string): (line: string) => AgentEvent[] {
  const hidden = new Set<string>()
  const withOutput = new Set<string>()

  return (line) => {
    let m: StreamLine
    try {
      m = JSON.parse(line)
    } catch {
      return []
    }
    const blocks = (Array.isArray(m.message?.content) ? m.message.content : []) as Block[]

    switch (m.type) {
      case 'system':
        return m.subtype === 'init' && m.session_id
          ? [{ type: 'session', sessionId: m.session_id }]
          : []
      case 'stream_event': {
        const d = m.event?.delta
        if (m.event?.type !== 'content_block_delta' || !d) return []
        if (d.type === 'text_delta' && d.text) return [{ type: 'text', delta: d.text }]
        if (d.type === 'thinking_delta' && d.thinking)
          return [{ type: 'thinking', delta: d.thinking }]
        return []
      }
      case 'assistant': {
        const out: AgentEvent[] = []
        for (const b of blocks) {
          if (b.type !== 'tool_use' || !b.id || !b.name) continue
          if (NOT_STEPS.has(b.name)) {
            hidden.add(b.id)
            const t = b.name === 'TodoWrite' ? todos(b.input ?? {}) : null
            if (t) out.push(t)
            continue
          }
          if (OUTPUT_TOOLS.has(b.name)) withOutput.add(b.id)
          out.push({
            type: 'step-start',
            step: {
              id: b.id,
              ...describeTool(b.name, b.input ?? {}, cwd),
              ...describeChange(b.name, b.input ?? {}),
              state: 'running'
            }
          })
        }
        return out
      }
      case 'user': {
        const out: AgentEvent[] = []
        for (const b of blocks) {
          if (b.type !== 'tool_result' || !b.tool_use_id || hidden.has(b.tool_use_id)) continue
          if (withOutput.has(b.tool_use_id)) {
            const text = resultText(b.content).trimEnd()
            if (text)
              out.push({
                type: 'step-output',
                id: b.tool_use_id,
                text: text.split('\n').slice(-OUTPUT_LINES).join('\n')
              })
          }
          out.push({ type: 'step-end', id: b.tool_use_id, ok: !b.is_error })
        }
        return out
      }
      case 'result': {
        const ok = m.subtype === 'success' && !m.is_error
        return [{ type: 'done', ok, message: ok ? null : (m.result ?? 'Something went wrong.') }]
      }
      default:
        return []
    }
  }
}

/** One line on its own (no memory between lines). */
export function parseClaudeLine(line: string, cwd: string): AgentEvent[] {
  return createClaudeParser(cwd)(line)
}
