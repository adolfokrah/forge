import type { Harness } from '@forge/harness'
import type { AgentId, ModelOption } from '@shared/models'
import { detectClaude } from './detect'
import { claudeModels, claudeOptions } from '../models'
import { runClaude } from './run'
import { hasSavedSession } from './sessions'

/** Claude Code, over `claude -p` stream-json. */
export const claudeHarness: Harness<AgentId, ModelOption> = {
  id: 'claude',
  meta: { product: 'Claude' },
  // Claude runs without the project's own settings, so its notes come from Forge.
  detect: (env) => detectClaude(env),
  models: async (status) => claudeOptions(status, await claudeModels(status)),
  can: { slashCommands: true, projectNotes: false },
  run: (turn, program) =>
    runClaude({
      binary: program.bin,
      env: program.env,
      cwd: turn.cwd,
      otherProjects: turn.otherProjects,
      // Frames the AI writes show on the Artifacts board as they're typed.
      onFileDraft: (draft) => turn.onEvent({ type: 'file-draft', draft }),
      // A saved conversation picks up what it missed; a fresh one gets the chat so far.
      prompt:
        turn.sessionId && hasSavedSession(turn.sessionId, program.env)
          ? (turn.missed ?? '') + turn.prompt
          : (turn.recap ?? '') + turn.prompt,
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
