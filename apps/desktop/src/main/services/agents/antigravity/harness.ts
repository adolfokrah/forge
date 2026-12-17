import { join } from 'path'
import type { Harness } from '@forge/harness'
import { runAntigravity } from './run'

/** Google's Antigravity CLI (Gemini), over ACP (`agy acp`). */
export const antigravityHarness: Harness<'antigravity'> = {
  id: 'antigravity',
  meta: { product: 'Gemini' },
  can: { slashCommands: true, projectNotes: true },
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
