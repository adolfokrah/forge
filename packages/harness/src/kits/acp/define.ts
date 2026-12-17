// A whole harness from a short spec, for any agent that speaks ACP: how to launch it,
// what it's called, and how to pick its model and effort. Everything else (sessions,
// resume, plan first, permissions, tools, streaming) comes from the kit.

import type {
  Capabilities,
  Harness,
  HarnessMeta,
  HarnessStatus,
  ModelChoice,
  Program
} from '../../contract/harness'
import { findOnPath } from '../find'
import type { Turn } from '../../contract/turn'
import { AcpClient, type AcpAgentInfo, type AcpSessionBase } from './client'
import { runAcpTurn } from './turn'

export interface AcpHarnessSpec<Id extends string, S extends AcpSessionBase> {
  id: Id
  meta: HarnessMeta
  can: Capabilities
  /** The program's name on PATH (`opencode`, `grok`), for finding it. */
  binary: string
  /** Whether it's installed and signed in. By default: found on PATH, sign-in unknown. */
  detect?: (env: Record<string, string | undefined>) => Promise<HarnessStatus<Id>>
  /** Its models for the picker, its own default first. */
  models: (status: HarnessStatus<Id>) => Promise<ModelChoice[]>
  /** The agent's name in messages, and how it takes Forge's instructions. */
  agent: AcpAgentInfo
  /** The arguments that start the agent in ACP mode (`['acp']`, `['agent', 'stdio']`). */
  args: (turn: Turn, program: Program) => string[] | Promise<string[]>
  /** Extra environment for the agent, on top of the program's. */
  env?: (turn: Turn, program: Program) => Record<string, string | undefined>
  /** Picks the turn's model and effort on a session. Log failures; don't throw. */
  applyOptions?: (client: AcpClient<S, unknown>, session: S, turn: Turn) => Promise<void>
  checkProgram?: Harness<Id>['checkProgram']
}

/** Turns an ACP spec into a harness Forge can run. */
export function defineAcpHarness<Id extends string, S extends AcpSessionBase = AcpSessionBase>(
  spec: AcpHarnessSpec<Id, S>
): Harness<Id> {
  return {
    id: spec.id,
    meta: spec.meta,
    can: spec.can,
    checkProgram: spec.checkProgram,
    detect:
      spec.detect ??
      (async (env) => {
        const path = await findOnPath(spec.binary, env)
        return path
          ? {
              id: spec.id,
              installed: true,
              path,
              version: null,
              loggedIn: null,
              account: null,
              plan: null
            }
          : { id: spec.id, installed: false }
      }),
    models: spec.models,
    locate: async (env) => {
      const bin = await findOnPath(spec.binary, env)
      return bin ? { bin, env } : null
    },
    run: (turn, program, host) =>
      runAcpTurn<S>({
        name: spec.agent.name,
        log: spec.id,
        cwd: turn.cwd,
        prompt: turn.prompt,
        recap: turn.recap,
        missed: turn.missed,
        planFirst: turn.planFirst,
        permissions: turn.permissions,
        sessionId: turn.sessionId,
        mcp: turn.tools.mcp,
        ask: turn.ask,
        onEvent: turn.onEvent,
        launch: async (handlers) => {
          const args = await spec.args(turn, program)
          const env = { ...program.env, ...spec.env?.(turn, program) }
          const proc = host.spawn(program.bin, args, { env, stdio: 'pipe', cwd: turn.cwd })
          return {
            client: new AcpClient<S, unknown>(proc, handlers, spec.agent),
            instructions: turn.instructions
          }
        },
        applyOptions: (client, session) =>
          spec.applyOptions?.(client, session, turn) ?? Promise.resolve()
      })
  }
}
