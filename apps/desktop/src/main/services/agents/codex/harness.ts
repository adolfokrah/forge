import type { Harness } from '@forge/harness'
import tile from '../tiles/chatgpt-tile.svg?raw'
import type { AgentId, ModelOption } from '@shared/models'
import { agentProgram, findAgentBinary } from '../locations'
import { installManaged } from '../managed'
import { isGptModel } from '../model-options'
import { resetUserEnv } from '../shell-env'
import {
  agentSignInInTerminal,
  clearAgentApiKey,
  setAgentApiKey,
  signOutAgent,
  startAgentSignIn
} from '../sign-in'
import { codexCommands } from './commands'
import { detectCodex } from './detect'
import { gptModels } from '../models'
import { runCodex } from './run'

/** ChatGPT's Codex, over `codex app-server`. */
export const codexHarness: Harness<AgentId, ModelOption> = {
  id: 'codex',
  meta: {
    product: 'ChatGPT (Codex)',
    serves: ['openai'],
    name: 'ChatGPT (Codex)',
    planName: 'ChatGPT',
    maker: 'ChatGPT',
    bills: 'your ChatGPT plan',
    about: 'Builds with GPT models. Forge downloads Codex from OpenAI once (about 150 MB).',
    signInLabel: 'Sign in with ChatGPT',
    signedOutText: 'Sign in with ChatGPT, or use your own OpenAI API key.',
    tile
  },
  locate: (env) => agentProgram('codex', env),
  install: async (onProgress) => {
    await installManaged('codex', onProgress)
    resetUserEnv()
  },
  account: {
    signIn: () => startAgentSignIn('codex'),
    signOut: () => signOutAgent('codex'),
    signInInTerminal: () => agentSignInInTerminal('codex'),
    apiKey: {
      label: 'OpenAI API key',
      placeholder: 'sk-…',
      set: (key) => setAgentApiKey('codex', key),
      clear: () => clearAgentApiKey('codex')
    }
  },
  // A GPT model must be in Codex's own list: one that left it isn't adopted.
  ownsModel: (id) => isGptModel(id),
  commands: async (cwd, env, skip) => {
    const binary = await findAgentBinary('codex', env)
    return binary ? codexCommands(binary, env, cwd, skip) : []
  },
  // Codex has no "/" commands: Forge names the skill instead.
  detect: (env) => detectCodex(env),
  models: (status) => gptModels(status),
  readyText: (agent) =>
    agent.billing === 'api-key'
      ? 'Ready · uses your OpenAI API key'
      : 'Ready · signed in with ChatGPT',
  can: { slashCommands: false, projectNotes: true, usage: true },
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
