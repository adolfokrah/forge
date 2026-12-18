import type { Effort, PermissionLevel } from '@shared/models'
import type { TurnTools } from '@forge/harness'
import type { HarnessEvent, Run } from '@forge/harness'
import { runAcpTurn } from '@forge/harness/kits/acp'
import type { AskUser } from '../ask-user'
import { DeepSeekAcp, type AcpSession } from './acp'

// One chat turn with DeepSeek Harness over ACP, on the harness standard's ACP kit. Only
// DeepSeek's own part lives here: matching its grouped model choices and effort levels.

/** A running turn (the standard's Run: done, cancel, setPermissions). */
export type DeepSeekRun = Run

/** Forge's three efforts, on the levels DeepSeek advertises (off, low, high, max). */
const EFFORT: Record<Effort, string> = { low: 'low', medium: 'high', high: 'max' }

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
  /** Absolute paths of attached pictures (sent as images when the agent takes them). */
  images?: string[]
  /** What every new session should be told (the project's notes and skills). */
  instructions?: string
  connectors?: TurnTools
  ask: AskUser
  onEvent: (e: HarnessEvent) => void
}): DeepSeekRun {
  return runAcpTurn<AcpSession>({
    name: 'DeepSeek',
    log: 'deepseek',
    ...opts,
    mcp: opts.connectors?.mcp ?? [],
    launch: async (handlers) => ({
      client: DeepSeekAcp.start(opts.command, opts.args, opts.env, handlers),
      // DeepSeek takes no instructions with the session: they go with the first message.
      instructions: opts.instructions ?? ''
    }),
    // The model option is a select over ["route","model"] pairs; match by model name.
    // The account route is what the patch selects, so build its pair when the
    // session's catalog didn't reach us (a resume may leave it out).
    applyOptions: async (acp, session) => {
      if (opts.model) {
        const choices =
          session.configOptions?.find((o) => o.id === 'model')?.options.flatMap((g) => g.options) ??
          []
        const match = choices.find((c) => {
          try {
            const value = JSON.parse(c.value) as unknown
            return Array.isArray(value) && value[1] === opts.model
          } catch {
            return false
          }
        })
        const value = match?.value ?? JSON.stringify(['deepseek-account', opts.model])
        await acp
          .setConfigOption(session.sessionId, 'model', value)
          .catch((e) => console.warn('[deepseek] model option:', (e as Error).message))
      }
      if (opts.effort)
        await acp
          .setConfigOption(session.sessionId, 'reasoning_effort', EFFORT[opts.effort])
          .catch((e) => console.warn('[deepseek] effort option:', (e as Error).message))
    }
  })
}
