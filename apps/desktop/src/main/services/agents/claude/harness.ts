import type { Harness } from '@forge/harness'
import tile from '../tiles/claude-code-tile.svg?raw'
import type { AgentId, ModelOption } from '@shared/models'
import { agentProgram, findAgentBinary } from '../locations'
import { installManaged } from '../managed'
import { resetUserEnv } from '../shell-env'
import { noteClaudeAccount } from '../account-switch'
import {
  agentSignInInTerminal,
  clearAgentApiKey,
  setAgentApiKey,
  signOutAgent,
  startAgentSignIn
} from '../sign-in'
import { claudeCommands } from './commands'
import { detectClaude } from './detect'
import { claudeModels, claudeOptions } from '../models'
import { runClaude } from './run'
import { hasSavedSession } from './sessions'

/** Claude Code, over `claude -p` stream-json. */
export const claudeHarness: Harness<AgentId, ModelOption> = {
  id: 'claude',
  meta: {
    product: 'Claude',
    serves: ['anthropic'],
    name: 'Claude',
    planName: 'Claude',
    maker: 'Claude',
    bills: 'your Claude plan',
    about: 'Builds with Claude. Forge downloads it from Anthropic once (about 190 MB).',
    signInLabel: 'Sign in with Claude',
    signedOutText: 'Sign in with your Claude account, or use your own Anthropic API key.',
    tile,
    required: true
  },
  locate: (env) => agentProgram('claude', env),
  install: async (onProgress) => {
    await installManaged('claude', onProgress)
    resetUserEnv()
  },
  account: {
    signIn: () => startAgentSignIn('claude'),
    signOut: () => signOutAgent('claude'),
    signInInTerminal: () => agentSignInInTerminal('claude'),
    apiKey: {
      label: 'Anthropic API key',
      placeholder: 'sk-ant-…',
      set: (key) => setAgentApiKey('claude', key),
      clear: () => clearAgentApiKey('claude')
    }
  },
  // Claude Code takes any of its names (aliases or full ids), so one saved before its
  // list changed still works.
  adoptModel: async (id, status) => ({
    ...claudeOptions(status, await claudeModels(status))[0],
    id,
    label: id
  }),
  commands: async (cwd, env, skip) => {
    const binary = await findAgentBinary('claude', env)
    return binary ? claudeCommands(binary, env, cwd, skip) : []
  },
  // Claude runs without the project's own settings, so its notes come from Forge.
  detect: async (env) => {
    const status = await detectClaude(env)
    // A different Claude account than last time: its chats start over (account-switch.ts).
    noteClaudeAccount(status)
    return status
  },
  models: async (status) => claudeOptions(status, await claudeModels(status)),
  readyText: (agent) => {
    if (agent.billing === 'cloud')
      return 'Ready · uses your cloud provider (Bedrock, Vertex or Foundry)'
    if (agent.billing === 'api-key')
      return agent.apiKey
        ? 'Ready · uses the Anthropic API key you added'
        : 'Ready · uses your ANTHROPIC_API_KEY'
    return `Ready · signed in with Claude${agent.account ? ` (${agent.account})` : ''}`
  },
  can: { slashCommands: true, projectNotes: false, anyModelName: true, usage: true },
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
