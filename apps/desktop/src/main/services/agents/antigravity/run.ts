import { rm } from 'fs/promises'
import type { TurnTools } from '@forge/harness'
import type { Effort, PermissionLevel } from '@shared/models'
import type { HarnessEvent, Run } from '@forge/harness'
import { runAcpTurn } from '@forge/harness/kits/acp'
import type { AskUser } from '../ask-user'
import { AntigravityAcp, type AcpSession } from './acp'
import { skillsNote, stageSkills } from './skills'

// One chat turn with Antigravity over ACP, on the harness standard's ACP kit. Only
// Antigravity's own parts live here: its staged skills and its model and thinking options.

/** A running turn (the standard's Run: done, cancel, setPermissions). */
export type AntigravityRun = Run

/** Forge's three efforts, on the thinking levels Antigravity advertises. */
const EFFORT: Record<Effort, string> = { low: 'low', medium: 'medium', high: 'high' }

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
  /** Absolute paths of attached pictures (sent as images when the agent takes them). */
  images?: string[]
  /** What every new session should be told (the project's notes and skills). */
  instructions?: string
  /** Forge's, the connectors' and the project's skill folders. */
  skillRoots?: string[]
  connectors?: TurnTools
  ask: AskUser
  onEvent: (e: HarnessEvent) => void
}): AntigravityRun {
  return runAcpTurn<AcpSession>({
    name: 'Antigravity',
    log: 'antigravity',
    ...opts,
    mcp: opts.connectors?.mcp ?? [],
    // Antigravity only reads skills inside folders it may use: stage a copy it can reach.
    launch: async (handlers) => {
      const staged = await stageSkills(opts.skillRoots ?? []).catch(() => null)
      const removeStaged = async (): Promise<void> => {
        if (staged) await rm(staged.dir, { recursive: true, force: true })
      }
      const args = staged ? [...opts.args, '--add-dir', staged.dir] : opts.args
      try {
        return {
          client: AntigravityAcp.start(opts.command, args, opts.env, handlers),
          instructions: (opts.instructions ?? '') + (staged ? skillsNote(staged) : ''),
          cleanup: removeStaged
        }
      } catch (e) {
        await removeStaged().catch(() => undefined)
        throw e
      }
    },
    // Antigravity lists a base model (gemini-4-hydrogen) and a separate thinking
    // level (low/medium/high/xhigh). Forge's picker uses the combined ids that
    // `agy models` prints, so split the suffix back into the two options.
    applyOptions: async (acp, session) => {
      if (!opts.model) return
      const suffixes = ['-xhigh', '-medium', '-high', '-low', '-max']
      const suffix = suffixes.find((s) => opts.model!.endsWith(s))
      const base = suffix ? opts.model!.slice(0, -suffix.length) : opts.model
      const modelOpt = session.configOptions?.find((o) => o.id === 'model')
      const modelChoice =
        modelOpt?.options.find((o) => o.value === opts.model) ??
        modelOpt?.options.find((o) => o.value === base) ??
        modelOpt?.options[0]
      await acp
        .setConfigOption(session.sessionId, 'model', modelChoice?.value ?? base)
        .catch((e) => console.warn('[antigravity] model option:', (e as Error).message))
      const wanted = suffix ? suffix.slice(1) : opts.effort ? EFFORT[opts.effort] : null
      if (wanted)
        await acp
          .setConfigOption(session.sessionId, 'thought_level', wanted)
          .catch((e) => console.warn('[antigravity] thought option:', (e as Error).message))
    }
  })
}
