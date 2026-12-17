// One chat turn with any ACP agent, turned into Forge's events: start the agent, open
// or resume a session, send the message (or plan first), stream updates as steps and
// text, and answer permission requests the way the person's permission level says.
// A harness only says how to launch its agent and how to pick its model and effort.

import type { PermissionLevel } from '../../contract/events'
import type { AskUser, HarnessEvent, McpServer, Run } from '../../contract/turn'
import { BUILD_PLAN, PLAN_ONLY } from '../plan'
import type {
  AcpClient,
  AcpHandlers,
  AcpPermissionRequest,
  AcpSessionBase,
  AcpUpdate
} from './client'
import { mcpServersFor } from './mcp'
import { answerPermission } from './permission'
import { blocksText, contentImage, contentText, stepFor, tail, todosFor } from './updates'

/** How long a cancelled turn may take to end before the agent is stopped. */
const CANCEL_GRACE_MS = 3000

/** The agent, started for one turn. */
export interface AcpLaunch<S extends AcpSessionBase> {
  client: AcpClient<S, unknown>
  /** Forge's instructions, plus anything launching added (notes on staged skills, say). */
  instructions: string
  /** Undoes what launching set up (staged folders), after the agent stops. */
  cleanup?: () => Promise<void>
}

export interface AcpTurnOptions<S extends AcpSessionBase> {
  /** The agent's name in messages ("Antigravity stopped unexpectedly."). */
  name: string
  /** The agent's tag in Forge's logs. */
  log: string
  /** Starts the agent with these handlers. */
  launch: (handlers: AcpHandlers) => Promise<AcpLaunch<S>>
  /** Picks the model and effort on a new or resumed session. Failures should only be logged. */
  applyOptions: (client: AcpClient<S, unknown>, session: S) => Promise<void>
  cwd: string
  prompt: string
  /** Chat so far, for a fresh conversation (the person switched models). */
  recap?: string | null
  /** What another model said since this one's last reply, for a resumed conversation. */
  missed?: string | null
  planFirst?: boolean
  permissions: PermissionLevel
  /** A conversation from an earlier turn, picked back up. */
  sessionId?: string
  mcp: McpServer[]
  ask: AskUser
  onEvent: (e: HarnessEvent) => void
}

/** Runs one turn with an ACP agent. */
export function runAcpTurn<S extends AcpSessionBase>(opts: AcpTurnOptions<S>): Run {
  let acp: AcpClient<S, unknown> | null = null
  let stage = 'starting'
  let finished = false
  let cancelled = false
  let turnText = ''
  const started = new Set<string>()
  const closed = new Set<string>()
  let cleanup: (() => Promise<void>) | undefined
  // The session the turn runs in, once open (Stop cancels its turn).
  let current: string | null = null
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
      // An image model answers with the picture itself: Forge saves and shows it.
      const image = contentImage(update.content)
      if (image) return opts.onEvent({ type: 'image-made', ...image })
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
        opts.onEvent({ type: 'step-start', step: stepFor(update, servers) })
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

  // The session's MCP servers, so their tools read as "Use shop: list orders".
  const servers = opts.mcp.map((m) => m.name)
  // The permission level now: the person may change it mid-reply (setPermissions).
  let permissions = opts.permissions

  /** A tool needs the person's approval; answer with the matching ACP option. */
  const onPermission = (request: AcpPermissionRequest): Promise<string | null> =>
    answerPermission(request, permissions, opts.ask, opts.name, servers)

  /** What a turn's stop reason means for the reply. */
  const outcome = (stopReason: string | undefined): { ok: boolean; message: string | null } => {
    if (stopReason === 'cancelled') return { ok: false, message: 'Stopped.' }
    if (stopReason === 'refusal') return { ok: false, message: `${opts.name} refused to go on.` }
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
      const launched = await opts.launch({
        onUpdate,
        onPermission,
        onExit: () => finish(false, cancelled ? 'Stopped.' : `${opts.name} stopped unexpectedly.`)
      })
      acp = launched.client
      cleanup = launched.cleanup
      const instructions = launched.instructions
      // An agent with no way to take instructions with the session gets them with the
      // first message of each new session instead.
      const lead = acp.takesInstructions ? '' : instructions
      await acp.initialize()
      stage = 'opening a session'
      const servers = mcpServersFor(opts.mcp)
      const resumed = opts.sessionId
        ? await acp.resumeSession(opts.sessionId, opts.cwd, servers, instructions).catch(() => null)
        : null
      // A connector (or the preview server) that can't be reached must not take the
      // whole turn with it: open the session without them.
      const openSession = async (): Promise<S> => {
        try {
          return await acp!.newSession(opts.cwd, servers, instructions)
        } catch (e) {
          if (!servers.length) throw e
          console.warn(`[${opts.log}] session without connectors:`, (e as Error).message)
          return acp!.newSession(opts.cwd, [], instructions)
        }
      }
      const applyOptions = (session: S): Promise<void> => opts.applyOptions(acp!, session)
      let session = resumed
      if (!session) session = await openSession()
      current = session.sessionId
      opts.onEvent({ type: 'session', sessionId: session.sessionId })
      await applyOptions(session)

      stage = 'sending the message'
      const context = resumed ? (opts.missed ?? '') : (opts.recap ?? '')
      const prompt = (resumed ? '' : lead) + context + opts.prompt
      if (!opts.planFirst) {
        try {
          afterPrompt((await acp.prompt(session.sessionId, prompt)).stopReason)
        } catch (e) {
          if (!resumed) throw e
          // A previous harness process can still own the resumed session (after a
          // restart, or a quick next message). Answer in a fresh session instead of
          // dropping the message.
          console.warn(`[${opts.log}] message on the resumed session failed:`, (e as Error).message)
          session = await openSession()
          current = session.sessionId
          opts.onEvent({ type: 'session', sessionId: session.sessionId })
          await applyOptions(session)
          afterPrompt(
            (await acp.prompt(session.sessionId, lead + (opts.recap ?? '') + opts.prompt))
              .stopReason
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
      finish(false, `${opts.name}: ${stage} failed: ${(e as Error).message}`)
    } finally {
      acp?.stop()
      await cleanup?.().catch(() => undefined)
    }
  })()

  return {
    done,
    setPermissions: (level) => {
      permissions = level
    },
    cancel: () => {
      cancelled = true
      finish(false, 'Stopped.')
      // End the turn the agent's own way, so its saved conversation stays clean for the
      // next message; stop the program if it hasn't ended in a few seconds.
      if (acp && current) {
        acp.cancel(current)
        const agent = acp
        setTimeout(() => agent.stop(), CANCEL_GRACE_MS)
      } else acp?.stop()
    }
  }
}
