import { join } from 'path'
import type { Harness } from '@forge/harness'
import tile from '../tiles/deepseek-tile.svg?raw'
import type { AgentId, ModelOption } from '@shared/models'
import { agentProgram } from '../locations'
import { isDeepseekModel } from '../model-options'
import { installDeepSeek } from './install'
import { signOutDeepSeek, startDeepseekSignIn } from './signin'
import { detectDeepSeek } from './detect'
import { deepseekOptions } from '../models'
import { DSH_HOME, runPatch } from './launch'
import { runDeepSeek } from './run'

/** DeepSeek Harness, over ACP (`dsh --profile acp`), from Forge's own pinned copy. */
export const deepseekHarness: Harness<AgentId, ModelOption> = {
  id: 'deepseek',
  meta: {
    product: 'DeepSeek',
    serves: ['deepseek'],
    name: 'DeepSeek',
    planName: 'DeepSeek',
    maker: 'DeepSeek',
    bills: 'your DeepSeek account',
    about: 'Builds with DeepSeek models. Forge downloads DeepSeek Harness once (about 800 MB).',
    signInLabel: 'Sign in with DeepSeek',
    signedOutText: 'Sign in with your DeepSeek account.',
    tile
  },
  locate: (env) => agentProgram('deepseek', env),
  install: async (onProgress) => {
    await installDeepSeek(onProgress)
  },
  account: { signIn: () => startDeepseekSignIn(), signOut: () => signOutDeepSeek() },
  ownsModel: (id) => isDeepseekModel(id),
  detect: () => detectDeepSeek(),
  models: async (status) => deepseekOptions(status),
  readyText: () => 'Ready · uses your DeepSeek account',
  can: { slashCommands: true, projectNotes: true, usage: true },
  // Node runs DeepSeek's launcher script, so the program must come with one.
  checkProgram: (program) =>
    program.launcher
      ? null
      : 'DeepSeek isn’t set up correctly. Open Settings › AI to set it up again.',
  run: async (turn, program) =>
    runDeepSeek({
      command: program.bin,
      args: [
        program.launcher!,
        '--profile',
        'acp',
        '--patch',
        // Forge's own skills and the project's, alongside the account route.
        await runPatch([...turn.tools.skillRoots, join(turn.forgePluginDir, 'skills')])
      ],
      env: { ...program.env, DSH_HOME },
      cwd: turn.cwd,
      prompt: turn.prompt,
      recap: turn.recap,
      missed: turn.missed,
      model: turn.model,
      sessionId: turn.sessionId,
      images: turn.images,
      instructions: turn.instructions,
      connectors: turn.tools,
      effort: turn.effort,
      planFirst: turn.planFirst,
      permissions: turn.permissions,
      ask: turn.ask,
      onEvent: turn.onEvent
    })
}
