import type { AgentId, ModelOption } from '@shared/models'
import type { Harness } from '@forge/harness'
import { defineAcpHarness } from '@forge/harness/kits/acp'
import tile from '../tiles/opencode-tile.svg?raw'
import { agentProgram } from '../locations'
import { installManaged } from '../managed'
import { getUserEnv, resetUserEnv } from '../shell-env'
import { openTerminal } from '../terminal-login'
import { opencodeEnv } from './config'
import { opencodeIds, opencodeModels } from './models'

/** OpenCode's own sign-in for a model provider, in a terminal (it lists them to pick). */
async function providerLogin(): Promise<{ opened: boolean; command: string }> {
  const prog = await agentProgram('opencode', await getUserEnv())
  if (!prog) throw new Error('Set up OpenCode first.')
  return openTerminal(prog.bin, ['auth', 'login'], prog.env)
}

/**
 * OpenCode, over ACP (`opencode acp`), from Forge's own pinned copy. It runs free models
 * with no account, and any provider the person connects in OpenCode.
 */
export const opencodeHarness: Harness<AgentId, ModelOption> = defineAcpHarness({
  id: 'opencode',
  meta: {
    product: 'OpenCode',
    name: 'OpenCode',
    planName: 'OpenCode',
    maker: 'OpenCode',
    bills: 'OpenCode (free, or your providers)',
    about:
      'Builds with free OpenCode models, or any model provider you connect. Forge downloads OpenCode once (about 65 MB).',
    signInLabel: 'Connect a provider',
    signedOutText: 'Connect a model provider in OpenCode.',
    tile
  },
  // OpenCode runs "/" commands itself. It doesn't read the project's notes here (its
  // project config is off), so Forge adds them to the instructions.
  can: { slashCommands: true, projectNotes: false },
  binary: 'opencode',
  locate: (env) => agentProgram('opencode', env),
  detect: async (env) => {
    const prog = await agentProgram('opencode', env)
    return prog
      ? {
          id: 'opencode',
          installed: true,
          path: prog.bin,
          version: prog.version,
          // Its free models need no account: it's ready once it's here.
          loggedIn: true,
          account: null,
          plan: null,
          managed: prog.managed
        }
      : { id: 'opencode', installed: false }
  },
  install: async (onProgress) => {
    await installManaged('opencode', onProgress)
    resetUserEnv()
  },
  models: async (status) =>
    opencodeModels(status as Parameters<typeof opencodeModels>[0], await getUserEnv()),
  ownsModel: (id) => opencodeIds.has(id) || id.startsWith('opencode/'),
  readyText: () => 'Ready · free OpenCode models, and any provider you connect',
  account: {
    signIn: async () => void (await providerLogin()),
    signInInTerminal: providerLogin,
    signOut: async () => {
      const prog = await agentProgram('opencode', await getUserEnv())
      if (prog) await openTerminal(prog.bin, ['auth', 'logout'], prog.env)
    }
  },
  // Forge's instructions go in OpenCode's own config when it starts (see config.ts).
  agent: { name: 'OpenCode', instructionsAtLaunch: true },
  args: () => ['acp'],
  env: (turn, program, host) => opencodeEnv(turn, program.env, host.dataDir),
  applyOptions: async (client, session, turn) => {
    await client
      .setConfigOption(session.sessionId, 'model', turn.model)
      .catch((e) => console.warn('[opencode] model option:', (e as Error).message))
  }
}) as Harness<AgentId, ModelOption>
