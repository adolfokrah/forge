import type { AgentEvent, AgentStep, Effort, PermissionLevel, TodoItem } from '@shared/models'
import type { AskUser } from '../ask-user'
import type { RunConnectors } from '../../connectors/run-config'
import { DeepSeekAcp, type AcpPermissionRequest, type AcpSession, type AcpUpdate } from './acp'

// One chat turn with DeepSeek Harness over ACP, turned into the same AgentEvents
// Claude and Codex produce. The harness works in the project folder; Forge answers
// its permission requests (one per tool) with the person's approval.

export interface DeepSeekRun {
  done: Promise<void>
  cancel: () => void
}

const PLAN_ONLY = [
  'Plan first: do not change any files yet.',
  'Look at the project, then reply with a short, numbered plan in plain words for a non-developer: what you will change and how it will look.',
  'End there. The user approves the plan before you build it.',
  ''
].join('\n')

const BUILD_PLAN = 'The plan is approved. Build it now, following the plan.'

/** Forge's three efforts, on the levels DeepSeek advertises (off, low, high, max). */
const EFFORT: Record<Effort, string> = { low: 'low', medium: 'high', high: 'max' }

/** Plain words for a tool's category, when the agent gives no title of its own. */
const KIND_LABEL: Record<string, string> = {
  read: 'Read a file',
  edit: 'Change a file',
  delete: 'Delete a file',
  move: 'Move a file',
  search: 'Search the project',
  execute: 'Run a command',
  think: 'Think it through',
  fetch: 'Fetch a page',
  switch_mode: 'Switch modes',
  other: 'Work on the project'
}

/** A message chunk's text (the block is a ContentBlock, not a list of them). */
function contentText(block: unknown): string {
  const b = block as { type?: string; text?: unknown } | undefined
  return b?.type === 'text' && typeof b.text === 'string' ? b.text : ''
}

/** Text out of ACP tool content blocks (output text, file diffs). */
function blocksText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return ''
  const out: string[] = []
  for (const raw of blocks) {
    const block = raw as Record<string, unknown>
    if (block.type === 'content') {
      const inner = block.content as { type?: string; text?: unknown } | undefined
      if (inner?.type === 'text' && typeof inner.text === 'string') out.push(inner.text)
    } else if (block.type === 'diff') {
      const next = typeof block.newText === 'string' ? block.newText : ''
      if (next) out.push(next)
    }
  }
  return out.join('\n')
}

/** The last few thousand characters, for a step's expandable output. */
function tail(text: string): string {
  const limit = 4000
  return text.length <= limit ? text : `…\n${text.slice(-limit)}`
}

/** The label and detail a step shows, from whatever the tool call describes. */
function stepFor(update: AcpUpdate): AgentStep {
  const kind = typeof update.kind === 'string' ? update.kind : 'other'
  const label =
    typeof update.title === 'string' && update.title.trim()
      ? update.title
      : (KIND_LABEL[kind] ?? KIND_LABEL.other)
  const locations = Array.isArray(update.locations) ? update.locations : []
  const paths = locations
    .map((l) => (l as { path?: unknown }).path)
    .filter((p): p is string => typeof p === 'string' && p.length > 0)
  const raw = update.rawInput as { command?: unknown } | undefined
  const detail =
    paths.length > 0
      ? paths.join(', ')
      : raw && typeof raw.command === 'string'
        ? raw.command
        : null
  return { id: String(update.toolCallId ?? ''), label, detail, state: 'running' }
}

function todosFor(update: AcpUpdate): TodoItem[] {
  const entries = Array.isArray(update.entries) ? update.entries : []
  return entries.map((raw) => {
    const entry = raw as { content?: unknown; status?: unknown }
    const status =
      entry.status === 'completed'
        ? 'completed'
        : entry.status === 'in_progress'
          ? 'in_progress'
          : 'pending'
    return { text: typeof entry.content === 'string' ? entry.content : '', status }
  })
}

/** Runs one turn with DeepSeek Harness. `command`/`args`/`env` launch `dsh --profile acp`. */
export function runDeepSeek(opts: {
  command: string
  args: readonly string[]
  env: NodeJS.ProcessEnv
  cwd: string
  prompt: string
  /** Chat so far, for a fresh conversation (the person switched models). */
  recap?: string | null
  /** What another model said since this one's last reply, for a resumed conversation. */
  missed?: string | null
  /** The ACP model config value (`["deepseek-account","deepseek-flash"]`). */
  model?: string
  effort?: Effort
  planFirst?: boolean
  permissions: PermissionLevel
  /** A conversation from an earlier turn, picked back up. */
  sessionId?: string
  /** What every new session should be told (the project's notes and skills). */
  instructions?: string
  connectors?: RunConnectors
  ask: AskUser
  onEvent: (e: AgentEvent) => void
}): DeepSeekRun {
  let acp: DeepSeekAcp | null = null
  let stage = 'starting'
  let finished = false
  let cancelled = false
  let turnText = ''
  const started = new Set<string>()
  const closed = new Set<string>()
  let resolveDone!: () => void
  const done = new Promise<void>((resolve) => (resolveDone = resolve))

  const finish = (ok: boolean, message: string | null): void => {
    if (finished) return
    finished = true
    opts.onEvent({ type: 'done', ok, message })
    resolveDone()
  }

  const onUpdate = (update: AcpUpdate): void => {
    if (update.sessionUpdate === 'agent_message_chunk') {
      const text = contentText(update.content)
      if (!text) return
      turnText += text
      opts.onEvent({ type: 'text', delta: text })
      return
    }
    if (update.sessionUpdate === 'agent_thought_chunk') {
      const text = contentText(update.content)
      if (text) opts.onEvent({ type: 'thinking', delta: text })
      return
    }
    if (update.sessionUpdate === 'tool_call' || update.sessionUpdate === 'tool_call_update') {
      const id = String(update.toolCallId ?? '')
      if (!id) return
      if (!started.has(id)) {
        started.add(id)
        opts.onEvent({ type: 'step-start', step: stepFor(update) })
      }
      const output = blocksText(update.content)
      if (output.trim()) opts.onEvent({ type: 'step-output', id, text: tail(output) })
      const status = typeof update.status === 'string' ? update.status : ''
      if ((status === 'completed' || status === 'failed') && !closed.has(id)) {
        closed.add(id)
        opts.onEvent({ type: 'step-end', id, ok: status === 'completed' })
      }
      return
    }
    if (update.sessionUpdate === 'plan') {
      opts.onEvent({ type: 'todos', items: todosFor(update) })
    }
  }

  /** A tool needs the person's approval; answer with the matching ACP option. */
  const onPermission = async (request: AcpPermissionRequest): Promise<string | null> => {
    const allowOnce = request.options.find((o) => o.kind === 'allow_once')?.optionId
    const allowAlways = request.options.find((o) => o.kind === 'allow_always')?.optionId
    const deny =
      request.options.find((o) => o.kind === 'reject_once')?.optionId ??
      request.options.find((o) => o.kind === 'reject_always')?.optionId
    const allow = allowOnce ?? allowAlways
    if (!allow) return null
    if (opts.permissions === 'skip') return allowAlways ?? allow
    if (opts.permissions === 'auto') return allow
    const answer = await opts.ask({
      kind: 'permission',
      title: request.toolCall.title ?? 'Let DeepSeek do this?',
      detail: request.toolCall.kind ?? null
    }).answer
    const decision = answer?.kind === 'permission' ? answer.decision : 'deny'
    if (decision === 'always') return allowAlways ?? allow
    if (decision === 'allow') return allow
    return deny ?? null
  }

  /** The connector MCP servers the session can call (ACP wants `type` and a headers list). */
  const mcpServers = (): unknown[] =>
    (opts.connectors?.mcp ?? []).map((server) => ({
      type: 'http',
      name: server.name,
      url: server.url,
      headers: server.token
        ? [
            {
              name: server.header ?? 'Authorization',
              value: server.header ? server.token : `Bearer ${server.token}`
            }
          ]
        : []
    }))

  /** What a turn's stop reason means for the reply. */
  const outcome = (stopReason: string | undefined): { ok: boolean; message: string | null } => {
    if (stopReason === 'cancelled') return { ok: false, message: 'Stopped.' }
    if (stopReason === 'refusal') return { ok: false, message: 'DeepSeek refused to go on.' }
    return {
      ok: true,
      message: stopReason === 'max_tokens' ? 'The reply hit its length limit.' : null
    }
  }
  const afterPrompt = (stopReason: string | undefined): void => {
    const r = outcome(stopReason)
    finish(r.ok, r.message)
  }

  void (async () => {
    try {
      acp = DeepSeekAcp.start(opts.command, opts.args, opts.env, {
        onUpdate,
        onPermission,
        onExit: () => finish(false, cancelled ? 'Stopped.' : 'DeepSeek stopped unexpectedly.')
      })
      await acp.initialize()
      stage = 'opening a session'
      const servers = mcpServers()
      const resumed = opts.sessionId
        ? await acp.resumeSession(opts.sessionId, opts.cwd, servers).catch(() => null)
        : null
      // A connector (or the preview server) that can't be reached must not take the
      // whole turn with it: open the session without them.
      const openSession = async (): Promise<AcpSession> => {
        try {
          return await acp!.newSession(opts.cwd, servers)
        } catch (e) {
          if (!servers.length) throw e
          console.warn('[deepseek] session without connectors:', (e as Error).message)
          return acp!.newSession(opts.cwd, [])
        }
      }
      // The model option is a select over ["route","model"] pairs; match by model name.
      // The account route is what the patch selects, so build its pair when the
      // session's catalog didn't reach us (a resume may leave it out).
      const applyOptions = async (session: AcpSession): Promise<void> => {
        if (opts.model) {
          const choices =
            session.configOptions
              ?.find((o) => o.id === 'model')
              ?.options.flatMap((g) => g.options) ?? []
          const match = choices.find((c) => {
            try {
              const value = JSON.parse(c.value) as unknown
              return Array.isArray(value) && value[1] === opts.model
            } catch {
              return false
            }
          })
          const value = match?.value ?? JSON.stringify(['deepseek-account', opts.model])
          await acp!
            .setConfigOption(session.sessionId, 'model', value)
            .catch((e) => console.warn('[deepseek] model option:', (e as Error).message))
        }
        if (opts.effort)
          await acp!
            .setConfigOption(session.sessionId, 'reasoning_effort', EFFORT[opts.effort])
            .catch((e) => console.warn('[deepseek] effort option:', (e as Error).message))
      }
      let session = resumed
      if (!session) session = await openSession()
      opts.onEvent({ type: 'session', sessionId: session.sessionId })
      await applyOptions(session)

      stage = 'sending the message'
      const context = resumed ? (opts.missed ?? '') : (opts.recap ?? '')
      const prompt = (resumed ? '' : (opts.instructions ?? '')) + context + opts.prompt
      if (!opts.planFirst) {
        try {
          afterPrompt((await acp.prompt(session.sessionId, prompt)).stopReason)
        } catch (e) {
          if (!resumed) throw e
          // A previous harness process can still own the resumed session (after a
          // restart, or a quick next message). Answer in a fresh session instead of
          // dropping the message.
          console.warn('[deepseek] message on the resumed session failed:', (e as Error).message)
          session = await openSession()
          opts.onEvent({ type: 'session', sessionId: session.sessionId })
          await applyOptions(session)
          afterPrompt(
            (
              await acp.prompt(
                session.sessionId,
                (opts.instructions ?? '') + (opts.recap ?? '') + opts.prompt
              )
            ).stopReason
          )
        }
      } else {
        // Plan, show it for approval, then build (or revise with the feedback). The
        // plan's turn must not end the reply: the approval still waits for the person.
        stage = 'sending the plan'
        let r = outcome((await acp.prompt(session.sessionId, PLAN_ONLY + prompt)).stopReason)
        while (r.ok && !cancelled) {
          const a = await opts.ask({ kind: 'plan', plan: turnText.trim() }).answer
          if (!a || a.kind !== 'plan') break
          if (a.approve) {
            stage = 'building the plan'
            const build = BUILD_PLAN + (a.feedback?.trim() ? `\n\n${a.feedback.trim()}` : '')
            r = outcome((await acp.prompt(session.sessionId, build)).stopReason)
            break
          }
          if (!a.feedback?.trim()) break
          turnText = ''
          r = outcome(
            (
              await acp.prompt(
                session.sessionId,
                PLAN_ONLY + `Change the plan: ${a.feedback.trim()}`
              )
            ).stopReason
          )
        }
        finish(r.ok, r.message)
      }
    } catch (e) {
      finish(false, `DeepSeek: ${stage} failed: ${(e as Error).message}`)
    } finally {
      acp?.stop()
    }
  })()

  return {
    done,
    cancel: () => {
      cancelled = true
      finish(false, 'Stopped.')
      acp?.stop()
    }
  }
}
