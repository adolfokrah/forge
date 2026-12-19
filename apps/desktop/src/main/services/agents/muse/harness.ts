import type { Harness } from '@forge/harness'
import { skillsListNote } from '../skills-note'
import { agentSandbox, envDir } from '../own-sandbox'
import { defineAcpHarness } from '@forge/harness/kits/acp'
import type { AgentId, ModelOption } from '@shared/models'
import tile from '../tiles/muse-tile.svg?raw'
import { getUserEnv, resetUserEnv } from '../shell-env'
import { openTerminal } from '../terminal-login'
import { detectMuse } from './detect'
import { installMuse } from './install'
import { DEFAULT_MODEL, isMuseModel, museOptions } from './models'
import { effortOption, MODE, type ConfigOption } from './options'
import { museProgram } from './program'
import { signOutMuse, startMuseSignIn } from './signin'

type MuseSession = { sessionId: string; configOptions?: ConfigOption[] }

/** Meta's Muse Code, over ACP (`muse acp`), from Forge's own pinned copy. */
export const museHarness: Harness<AgentId, ModelOption> = defineAcpHarness<AgentId, MuseSession>({
  id: 'muse',
  meta: {
    product: 'Muse',
    serves: ['meta'],
    name: 'Muse Code',
    planName: 'Muse',
    maker: 'Meta',
    bills: 'your Meta AI plan',
    about:
      'Builds with Meta’s Muse Spark models. Forge downloads Meta’s Muse Code CLI once (about 540 MB).',
    signInLabel: 'Sign in with Meta',
    signedOutText: 'Sign in with your Meta account to use Muse.',
    tile
  },
  // Muse runs "/" commands itself; Forge adds the project's notes to the instructions.
  can: { slashCommands: true, projectNotes: false },
  binary: 'muse',
  locate: (env) => museProgram(env),
  detect: (env) => detectMuse(env),
  install: async (onProgress) => {
    await installMuse(onProgress)
    resetUserEnv()
  },
  account: {
    signIn: () => startMuseSignIn(),
    signInInTerminal: async () => {
      const prog = await museProgram(await getUserEnv())
      if (!prog) throw new Error('Set up Muse first.')
      return openTerminal(prog.bin, ['login'], prog.env, 'Sign in to Muse')
    },
    signOut: () => signOutMuse()
  },
  models: async (status) => museOptions(status),
  ownsModel: isMuseModel,
  readyText: () => 'Ready · signed in with Meta',
  agent: { name: 'Muse' },
  // The connectors' and the project's skills: Muse only looks in its own skill folders.
  instructions: (turn) => skillsListNote(turn.tools.skillRoots),
  // On macOS, Muse and its commands run in Forge's sandbox in Always ask and Auto.
  sandbox: agentSandbox((env) => [
    `${envDir(env, 'XDG_CONFIG_HOME', '~/.config')}/muse`,
    `${envDir(env, 'XDG_DATA_HOME', '~/.local/share')}/muse`,
    `${envDir(env, 'XDG_STATE_HOME', '~/.local/state')}/muse`,
    `${envDir(env, 'XDG_CACHE_HOME', '~/.cache')}/muse`
  ]),
  // Muse picks its model when it starts; the approval mode and thinking level per session.
  // --trust-workspace: Muse loads the project's own skills and rules (the person's own
  // project, opened in Forge); without it Muse ignores them when no terminal can ask.
  args: (turn) => [
    'acp',
    '--trust-workspace',
    '--model',
    isMuseModel(turn.model) ? turn.model : DEFAULT_MODEL
  ],
  applyOptions: async (client, session, turn) => {
    await client
      .setConfigOption(session.sessionId, 'mode', MODE[turn.permissions])
      .catch((e) => console.warn('[muse] mode option:', (e as Error).message))
    const effort = effortOption(session.configOptions, turn.effort)
    if (effort)
      await client
        .setConfigOption(session.sessionId, effort.id, effort.value)
        .catch((e) => console.warn('[muse] effort option:', (e as Error).message))
  }
}) as Harness<AgentId, ModelOption>
