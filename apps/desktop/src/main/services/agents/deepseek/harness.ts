import { join } from 'path'
import type { Harness } from '@forge/harness'
import type { AgentId, ModelOption } from '@shared/models'
import { detectDeepSeek } from './detect'
import { deepseekOptions } from '../models'
import { DSH_HOME, runPatch } from './launch'
import { runDeepSeek } from './run'

/** DeepSeek Harness, over ACP (`dsh --profile acp`), from Forge's own pinned copy. */
export const deepseekHarness: Harness<AgentId, ModelOption> = {
  id: 'deepseek',
  meta: { product: 'DeepSeek' },
  detect: () => detectDeepSeek(),
  models: async (status) => deepseekOptions(status),
  can: { slashCommands: true, projectNotes: true },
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
      instructions: turn.instructions,
      connectors: turn.tools,
      effort: turn.effort,
      planFirst: turn.planFirst,
      permissions: turn.permissions,
      ask: turn.ask,
      onEvent: turn.onEvent
    })
}
