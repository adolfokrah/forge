import type { AgentEvent, TodoItem } from '@shared/models'
import { describeChange, describeTool } from './describe'

// Turns `claude -p --output-format stream-json --include-partial-messages` lines
// into Forge AgentEvents. Text comes from the partial deltas; finished assistant
// messages are only read for tool calls, so text is never shown twice.

// Step labels live in describe.ts; re-exported for existing importers.
export { describeChange, describeFile, describeTool } from './describe'

interface StreamLine {
  type?: string
  subtype?: string
  session_id?: string
  is_error?: boolean
  result?: string
  /** `background_tasks_changed`: what still runs on its own. */
  tasks?: { task_id?: string; description?: string }[]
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
        if (m.subtype === 'background_tasks_changed' && Array.isArray(m.tasks))
          return [
            {
              type: 'background',
              tasks: m.tasks.map((t, i) => ({
                id: t.task_id ?? String(i),
                label: t.description || 'Background work'
              }))
            }
          ]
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
