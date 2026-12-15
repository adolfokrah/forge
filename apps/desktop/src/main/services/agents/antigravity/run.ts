import { rm } from 'fs/promises'
import type { AgentEvent, AgentStep, Effort, PermissionLevel, TodoItem } from '@shared/models'
import type { AskUser } from '../ask-user'
import type { RunConnectors } from '../../connectors/run-config'
import { AntigravityAcp, type AcpPermissionRequest, type AcpSession, type AcpUpdate } from './acp'
import { skillsNote, stageSkills, type StagedSkills } from './skills'
import { mcpServersFor } from './mcp'

// One chat turn with Antigravity over ACP, turned into the same AgentEvents
// Claude and Codex produce. Antigravity works in the project folder; Forge answers
// its permission requests (one per tool) with the person's approval.

export interface AntigravityRun {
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

/** Forge's three efforts, on the thinking levels Antigravity advertises. */
const EFFORT: Record<Effort, string> = { low: 'low', medium: 'medium', high: 'high' }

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

/** Runs one turn with Antigravity. `command`/`args`/`env` launch `agy acp`. */
export function runAntigravity(opts: {
  command: string
  args: readonly string[]
  env: NodeJS.ProcessEnv
  cwd: string
  prompt: string
  /** Chat so far, for a fresh conversation (the person switched models). */
  recap?: string | null
  /** What another model said since this one's last reply, for a resumed conversation. */
  missed?: string | null
  /** The selected Antigravity model id (`gemini-4-hydrogen-high`). */
  model?: string
  effort?: Effort
  planFirst?: boolean
  permissions: PermissionLevel
  /** A conversation from an earlier turn, picked back up. */
  sessionId?: string
  /** What every new session should be told (the project's notes and skills). */
  instructions?: string
  /** Forge's, the connectors' and the project's skill folders. */
  skillRoots?: string[]
  connectors?: RunConnectors
  ask: AskUser
  onEvent: (e: AgentEvent) => void
}): AntigravityRun {
  let acp: AntigravityAcp | null = null
  let stage = 'starting'
  let finished = false
  let cancelled = false
  let turnText = ''
  const started = new Set<string>()
  const closed = new Set<string>()
  let staged: StagedSkills | null = null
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
      title: request.toolCall.title ?? 'Let Antigravity do this?',
      detail: request.toolCall.kind ?? null
    }).answer
    const decision = answer?.kind === 'permission' ? answer.decision : 'deny'
    if (decision === 'always') return allowAlways ?? allow
    if (decision === 'allow') return allow
    return deny ?? null
  }

  const mcpServers = (): unknown[] => mcpServersFor(opts.connectors?.mcp ?? [])

  /** What a turn's stop reason means for the reply. */
  const outcome = (stopReason: string | undefined): { ok: boolean; message: string | null } => {
    if (stopReason === 'cancelled') return { ok: false, message: 'Stopped.' }
    if (stopReason === 'refusal') return { ok: false, message: 'Antigravity refused to go on.' }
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
      staged = await stageSkills(opts.skillRoots ?? []).catch(() => null)
      const args = staged ? [...opts.args, '--add-dir', staged.dir] : opts.args
      const instructions = (opts.instructions ?? '') + (staged ? skillsNote(staged) : '')
      acp = AntigravityAcp.start(opts.command, args, opts.env, {
        onUpdate,
        onPermission,
        onExit: () => finish(false, cancelled ? 'Stopped.' : 'Antigravity stopped unexpectedly.')
      })
      await acp.initialize()
      stage = 'opening a session'
      const servers = mcpServers()
      const resumed = opts.sessionId
        ? await acp.resumeSession(opts.sessionId, opts.cwd, servers, instructions).catch(() => null)
        : null
      // A connector (or the preview server) that can't be reached must not take the
      // whole turn with it: open the session without them.
      const openSession = async (): Promise<AcpSession> => {
        try {
          return await acp!.newSession(opts.cwd, servers, instructions)
        } catch (e) {
          if (!servers.length) throw e
          console.warn('[antigravity] session without connectors:', (e as Error).message)
          return acp!.newSession(opts.cwd, [], instructions)
        }
      }
      // Antigravity lists a base model (gemini-4-hydrogen) and a separate thinking
      // level (low/medium/high/xhigh). Forge's picker uses the combined ids that
      // `agy models` prints, so split the suffix back into the two options.
      const applyOptions = async (session: AcpSession): Promise<void> => {
        if (!opts.model) return
        const suffixes = ['-xhigh', '-medium', '-high', '-low', '-max']
        const suffix = suffixes.find((s) => opts.model!.endsWith(s))
        const base = suffix ? opts.model!.slice(0, -suffix.length) : opts.model
        const modelOpt = session.configOptions?.find((o) => o.id === 'model')
        const modelChoice =
          modelOpt?.options.find((o) => o.value === opts.model) ??
          modelOpt?.options.find((o) => o.value === base) ??
          modelOpt?.options[0]
        await acp!
          .setConfigOption(session.sessionId, 'model', modelChoice?.value ?? base)
          .catch((e) => console.warn('[antigravity] model option:', (e as Error).message))
        const wanted = suffix ? suffix.slice(1) : opts.effort ? EFFORT[opts.effort] : null
        if (wanted)
          await acp!
            .setConfigOption(session.sessionId, 'thought_level', wanted)
            .catch((e) => console.warn('[antigravity] thought option:', (e as Error).message))
      }
      let session = resumed
      if (!session) session = await openSession()
      opts.onEvent({ type: 'session', sessionId: session.sessionId })
      await applyOptions(session)

      stage = 'sending the message'
      const context = resumed ? (opts.missed ?? '') : (opts.recap ?? '')
      const prompt = context + opts.prompt
      if (!opts.planFirst) {
        try {
          afterPrompt((await acp.prompt(session.sessionId, prompt)).stopReason)
        } catch (e) {
          if (!resumed) throw e
          // A previous harness process can still own the resumed session (after a
          // restart, or a quick next message). Answer in a fresh session instead of
          // dropping the message.
          console.warn('[antigravity] message on the resumed session failed:', (e as Error).message)
          session = await openSession()
          opts.onEvent({ type: 'session', sessionId: session.sessionId })
          await applyOptions(session)
          afterPrompt(
            (await acp.prompt(session.sessionId, (opts.recap ?? '') + opts.prompt)).stopReason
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
      finish(false, `Antigravity: ${stage} failed: ${(e as Error).message}`)
    } finally {
      acp?.stop()
      if (staged) await rm(staged.dir, { recursive: true, force: true }).catch(() => undefined)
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
