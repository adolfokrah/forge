import type { Harness } from '@forge/harness'
import type { AgentId, ModelOption } from '@shared/models'
import { detectCodex } from './detect'
import { gptModels } from '../models'
import { runCodex } from './run'

/** ChatGPT's Codex, over `codex app-server`. */
export const codexHarness: Harness<AgentId, ModelOption> = {
  id: 'codex',
  meta: { product: 'ChatGPT (Codex)' },
  // Codex has no "/" commands: Forge names the skill instead.
  detect: (env) => detectCodex(env),
  models: (status) => gptModels(status),
  can: { slashCommands: false, projectNotes: true },
  run: (turn, program) =>
    runCodex({
      binary: program.bin,
      env: program.env,
      cwd: turn.cwd,
      otherProjects: turn.otherProjects,
      prompt: turn.prompt,
      images: turn.images,
      model: turn.model,
      threadId: turn.sessionId,
      recap: turn.recap,
      missed: turn.missed,
      instructions: turn.instructions,
      connectors: turn.tools,
      effort: turn.effort,
      planFirst: turn.planFirst,
      permissions: turn.permissions,
      ask: turn.ask,
      // Codex saves its images where its sandbox can't reach; Forge copies them in.
      onGeneratedImage: (path) => turn.onEvent({ type: 'image-saved', path }),
      onEvent: turn.onEvent
    })
}
