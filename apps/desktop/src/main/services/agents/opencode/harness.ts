import { realpathSync } from 'fs'
import { dirname } from 'path'
import type { AgentId, ModelOption } from '@shared/models'
import type { Harness } from '@forge/harness'
import { defineAcpHarness } from '@forge/harness/kits/acp'
import tile from '../tiles/opencode-tile.svg?raw'
import { agentProgram } from '../locations'
import { installManaged } from '../managed'
import { getUserEnv, resetUserEnv } from '../shell-env'
import { openTerminal } from '../terminal-login'
import { opencodeEnv } from './config'
import { sandboxed } from './sandbox'
import { AGENTS_DIR } from '../managed'
import { DEFAULT_MODEL, opencodeIds, opencodeModels } from './models'
import { isImageModel } from '../../images/image-request'
import { connectProvider } from './connect'
import { connectedProviders, PROVIDERS, providerNames } from './providers'

/** OpenCode's own sign-in for a model provider, in a terminal (it lists them to pick). */
async function providerLogin(): Promise<{ opened: boolean; command: string }> {
  const prog = await agentProgram('opencode', await getUserEnv())
  if (!prog) throw new Error('Set up OpenCode first.')
  return openTerminal(prog.bin, ['auth', 'login'], prog.env, 'Connect to OpenCode')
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
    tile,
    badge: 'Free models',
    fallback: true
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
          // The providers connected in OpenCode, so connecting one reloads the models.
          account: providerNames(await connectedProviders(prog.env)) || null,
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
  readyText: (agent) =>
    agent.account
      ? `Ready · free OpenCode models, plus ${agent.account}`
      : 'Ready · free OpenCode models. Connect a provider for more.',
  account: {
    signIn: async () => void (await providerLogin()),
    signInInTerminal: providerLogin,
    providers: PROVIDERS.map(({ id, label, kind, note }) => ({ id, label, kind, note })),
    connectProvider,
    signOut: async () => {
      const prog = await agentProgram('opencode', await getUserEnv())
      if (prog) await openTerminal(prog.bin, ['auth', 'logout'], prog.env, 'Sign out of OpenCode')
    }
  },
  // Forge's instructions go in OpenCode's own config when it starts (see config.ts).
  agent: { name: 'OpenCode', instructionsAtLaunch: true },
  args: () => ['acp'],
  // OpenCode's own plan agent: read-only while planning, then its build agent.
  planMode: { configId: 'mode', plan: 'plan', build: 'build' },
  env: (turn, program, host) => opencodeEnv(turn, program.env, host.dataDir),
  // On macOS, OpenCode and its commands run in Forge's sandbox (sandbox.ts).
  sandbox: (turn, program, args, host) =>
    sandboxed(
      turn.permissions,
      {
        cwd: turn.cwd,
        otherProjects: turn.otherProjects,
        keep: [
          dirname(dirname(realpathSync(program.bin))),
          AGENTS_DIR,
          host.dataDir,
          turn.forgePluginDir,
          ...turn.tools.pluginDirs,
          ...turn.tools.skillRoots
        ]
      },
      program.bin,
      args
    ),
  applyOptions: async (client, session, turn) => {
    // An image model can't drive tools: the chat runs on OpenCode's default model, and
    // the picked image model makes the pictures (make_image).
    const model = isImageModel(turn.model) ? DEFAULT_MODEL : turn.model
    await client
      .setConfigOption(session.sessionId, 'model', model)
      .catch((e) => console.warn('[opencode] model option:', (e as Error).message))
  }
}) as Harness<AgentId, ModelOption>
