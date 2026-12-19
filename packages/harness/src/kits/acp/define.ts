// A whole harness from a short spec, for any agent that speaks ACP: how to launch it,
// what it's called, and how to pick its model and effort. Everything else (sessions,
// resume, plan first, permissions, tools, streaming) comes from the kit.

import type {
  Capabilities,
  Harness,
  HarnessHost,
  HarnessMeta,
  HarnessStatus,
  ModelChoice,
  Program
} from '../../contract/harness'
import { findOnPath } from '../find'
import type { Turn } from '../../contract/turn'
import { AcpClient, type AcpAgentInfo, type AcpSessionBase } from './client'
import { runAcpTurn } from './turn'

/** The parts of any harness an ACP spec may also give (install, sign-in, wording…). */
type HarnessExtras<Id extends string> = Pick<
  Harness<Id>,
  'install' | 'account' | 'readyText' | 'ownsModel' | 'adoptModel' | 'commands' | 'checkProgram'
>

export interface AcpHarnessSpec<
  Id extends string,
  S extends AcpSessionBase
> extends HarnessExtras<Id> {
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
  /**
   * Adds to Forge's instructions at launch (a list of skills the agent can't find on its
   * own, say). Its text follows Forge's instructions.
   */
  instructions?: (turn: Turn) => string | Promise<string>
  /** The arguments that start the agent in ACP mode (`['acp']`, `['agent', 'stdio']`). */
  args: (turn: Turn, program: Program) => string[] | Promise<string[]>
  /**
   * Extra environment for the agent, on top of the program's. It may write files it
   * points to (a config, the instructions) in `host.dataDir`.
   */
  env?: (
    turn: Turn,
    program: Program,
    host: HarnessHost
  ) => Record<string, string | undefined> | Promise<Record<string, string | undefined>>
  /**
   * Starts the agent inside a sandbox: the command to run instead of the program and its
   * arguments (macOS `sandbox-exec -p <profile> <bin> …`), or null to run it as it is.
   */
  sandbox?: (
    turn: Turn,
    program: Program,
    args: string[],
    host: HarnessHost
  ) => { bin: string; args: string[] } | null | Promise<{ bin: string; args: string[] } | null>
  /** The agent's own plan mode, as a session option (OpenCode: "mode", "plan" / "build"). */
  planMode?: { configId: string; plan: string; build: string }
  /** Finds the program. By default: `binary` on PATH. */
  locate?: Harness<Id>['locate']
  /** Picks the turn's model and effort on a session. Log failures; don't throw. */
  applyOptions?: (client: AcpClient<S, unknown>, session: S, turn: Turn) => Promise<void>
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
    install: spec.install,
    account: spec.account,
    readyText: spec.readyText,
    ownsModel: spec.ownsModel,
    adoptModel: spec.adoptModel,
    commands: spec.commands,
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
    locate:
      spec.locate ??
      (async (env) => {
        const bin = await findOnPath(spec.binary, env)
        return bin ? { bin, env } : null
      }),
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
        images: turn.images,
        planMode: spec.planMode,
        mcp: turn.tools.mcp,
        ask: turn.ask,
        onEvent: turn.onEvent,
        launch: async (handlers) => {
          const args = await spec.args(turn, program)
          const env = { ...program.env, ...(await spec.env?.(turn, program, host)) }
          const run = (await spec.sandbox?.(turn, program, args, host)) ?? {
            bin: program.bin,
            args
          }
          const proc = host.spawn(run.bin, run.args, { env, stdio: 'pipe', cwd: turn.cwd })
          return {
            client: new AcpClient<S, unknown>(proc, handlers, spec.agent),
            instructions: turn.instructions + ((await spec.instructions?.(turn)) ?? '')
          }
        },
        applyOptions: (client, session) =>
          spec.applyOptions?.(client, session, turn) ?? Promise.resolve()
      })
  }
}
