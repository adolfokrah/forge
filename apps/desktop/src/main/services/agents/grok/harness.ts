import type { Harness } from '@forge/harness'
import { skillsListNote } from '../skills-note'
import { agentSandbox, envDir } from '../own-sandbox'
import { defineAcpHarness } from '@forge/harness/kits/acp'
import type { AgentId, ModelOption } from '@shared/models'
import tile from '../tiles/grok-tile.svg?raw'
import { getUserEnv, resetUserEnv } from '../shell-env'
import { openTerminal } from '../terminal-login'
import { detectGrok, grokModelIds } from './detect'
import { installGrok } from './install'
import { DEFAULT_MODEL, grokOptions, isGrokModel } from './models'
import { grokProgram } from './program'
import { signOutGrok, startGrokSignIn } from './signin'

/** xAI's Grok Build, over ACP (`grok agent stdio`), from Forge's own pinned copy. */
export const grokHarness: Harness<AgentId, ModelOption> = defineAcpHarness({
  id: 'grok',
  meta: {
    product: 'Grok',
    serves: ['xai'],
    name: 'Grok Build',
    planName: 'Grok',
    maker: 'xAI',
    bills: 'your SuperGrok or X Premium plan',
    about: 'Builds with Grok models. Forge downloads xAI’s Grok Build CLI once (about 200 MB).',
    signInLabel: 'Sign in with Grok',
    signedOutText: 'Sign in with Grok to use its models.',
    tile
  },
  // Grok runs "/" commands itself. It reads AGENTS.md only in folders it was told to
  // trust, so Forge adds the project's notes to the instructions.
  can: { slashCommands: true, projectNotes: false },
  binary: 'grok',
  locate: (env) => grokProgram(env),
  detect: (env) => detectGrok(env),
  install: async (onProgress) => {
    await installGrok(onProgress)
    resetUserEnv()
  },
  account: {
    signIn: () => startGrokSignIn(),
    signInInTerminal: async () => {
      const prog = await grokProgram(await getUserEnv())
      if (!prog) throw new Error('Set up Grok first.')
      return openTerminal(prog.bin, ['login'], prog.env, 'Sign in to Grok')
    },
    signOut: () => signOutGrok()
  },
  models: async (status) => grokOptions(status, grokModelIds),
  ownsModel: isGrokModel,
  readyText: () => 'Ready · signed in with Grok',
  agent: { name: 'Grok' },
  // The connectors' and the project's skills: Grok only looks in its own skill folders.
  instructions: (turn) => skillsListNote(turn.tools.skillRoots),
  // On macOS, Grok and its commands run in Forge's sandbox in Always ask and Auto.
  sandbox: agentSandbox((env) => [
    envDir(env, 'GROK_HOME', '~/.grok'),
    `${envDir(env, 'XDG_CACHE_HOME', '~/.cache')}/grok`
  ]),
  // Its own process for each chat (never a shared leader), so Forge's tools and folder hold.
  args: () => ['agent', '--no-leader', 'stdio'],
  applyOptions: async (client, session, turn) => {
    const model = isGrokModel(turn.model) ? turn.model : DEFAULT_MODEL
    await client
      .setConfigOption(session.sessionId, 'model', model)
      .catch((e) => console.warn('[grok] model option:', (e as Error).message))
    if (turn.effort)
      await client
        .setConfigOption(session.sessionId, 'reasoning_effort', turn.effort)
        .catch((e) => console.warn('[grok] effort option:', (e as Error).message))
  }
}) as Harness<AgentId, ModelOption>
