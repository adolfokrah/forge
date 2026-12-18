import { join } from 'path'
import type { Harness } from '@forge/harness'
import tile from '../tiles/gemini-tile.svg?raw'
import type { AgentId, ModelOption } from '@shared/models'
import { agentProgram } from '../locations'
import { resetUserEnv } from '../shell-env'
import { installAntigravity } from './install'
import { signOutAntigravity, startAntigravitySignIn } from './signin'
import { detectAntigravity } from './detect'
import { antigravityModels } from '../models'
import { antigravityOptions, isAntigravityModel } from '../model-options'
import { runAntigravity } from './run'

/** Google's Antigravity CLI (Gemini), over ACP (`agy acp`). */
export const antigravityHarness: Harness<AgentId, ModelOption> = {
  id: 'antigravity',
  meta: {
    product: 'Gemini',
    serves: ['google'],
    name: 'Gemini (Antigravity)',
    planName: 'Gemini',
    maker: 'Google',
    bills: 'your Google plan',
    about:
      'Builds with Gemini models. Forge downloads Google’s Antigravity CLI once (about 100 MB; Windows about 300 MB).',
    signInLabel: 'Sign in with Google',
    signedOutText: 'Sign in with Google to use Gemini.',
    tile
  },
  locate: (env) => agentProgram('antigravity', env),
  install: async (onProgress) => {
    await installAntigravity(onProgress)
    resetUserEnv()
  },
  account: { signIn: () => startAntigravitySignIn(), signOut: () => signOutAntigravity() },
  ownsModel: (id) => isAntigravityModel(id),
  // Antigravity's ids combine a model and a thinking level; one not listed keeps the
  // first entry's settings under its own id.
  adoptModel: async (id, status) => {
    const first = antigravityOptions(status, await antigravityModels(status))[0]
    return first ? { ...first, id, label: id } : null
  },
  detect: (env) => detectAntigravity(env),
  models: async (status) => antigravityOptions(status, await antigravityModels(status)),
  readyText: (agent) =>
    `Ready · signed in with Google${agent.account ? ` (${agent.account})` : ''}`,
  can: { slashCommands: true, projectNotes: true, usage: true },
  run: (turn, program) =>
    runAntigravity({
      command: program.bin,
      args: [
        'acp',
        '--process-per-session',
        '--disable-telemetry',
        ...(turn.permissions === 'skip' ? ['--dangerously-skip-permissions'] : [])
      ],
      env: program.env,
      cwd: turn.cwd,
      prompt: turn.prompt,
      recap: turn.recap,
      missed: turn.missed,
      model: turn.model,
      sessionId: turn.sessionId,
      images: turn.images,
      instructions: turn.instructions,
      skillRoots: [...turn.tools.skillRoots, join(turn.forgePluginDir, 'skills')],
      connectors: turn.tools,
      effort: turn.effort,
      planFirst: turn.planFirst,
      permissions: turn.permissions,
      ask: turn.ask,
      onEvent: turn.onEvent
    })
}
