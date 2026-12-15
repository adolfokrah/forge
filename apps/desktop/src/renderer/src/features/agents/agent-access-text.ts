import type { AgentId, AgentStatus } from '@shared/models'

// Wording for how each AI is reached (see AccessActions).

type Ready = Extract<AgentStatus, { installed: true }>

export const AGENT_NAMES: Record<AgentStatus['id'], string> = {
  claude: 'Claude',
  codex: 'ChatGPT (Codex)',
  deepseek: 'DeepSeek',
  antigravity: 'Gemini (Antigravity)'
}

/** What an AI is, and what installing it means. */
export function missingText(id: AgentId): string {
  if (id === 'claude')
    return 'Builds with Claude. Forge downloads it from Anthropic once (about 190 MB).'
  if (id === 'codex')
    return 'Optional. Builds with GPT models. Forge downloads Codex from OpenAI once (about 150 MB).'
  if (id === 'deepseek')
    return 'Optional. Builds with DeepSeek models. Forge downloads DeepSeek Harness once (about 800 MB).'
  return 'Optional. Builds with Gemini models. Forge downloads Google’s Antigravity CLI once (about 100 MB; Windows about 300 MB).'
}

/** "Ready · …" line for a signed-in AI. */
export function readyText(agent: Ready): string {
  if (agent.id === 'claude') {
    if (agent.billing === 'cloud')
      return 'Ready · uses your cloud provider (Bedrock, Vertex or Foundry)'
    if (agent.billing === 'api-key')
      return agent.apiKey
        ? 'Ready · uses the Anthropic API key you added'
        : 'Ready · uses your ANTHROPIC_API_KEY'
    return `Ready · signed in with your Claude account${agent.account ? ` (${agent.account})` : ''}`
  }
  if (agent.id === 'deepseek') return 'Ready · uses your DeepSeek account'
  if (agent.id === 'antigravity')
    return `Ready · signed in with Google${agent.account ? ` (${agent.account})` : ''}`
  return agent.billing === 'api-key'
    ? 'Ready · uses your OpenAI API key'
    : 'Ready · signed in with ChatGPT'
}

/** How to give an AI access, for one that is set up but signed out. */
export function needsAccessText(id: AgentStatus['id']): string {
  if (id === 'deepseek') return 'Sign in with your DeepSeek account.'
  if (id === 'antigravity') return 'Sign in with Google to use Gemini.'
  return id === 'claude'
    ? 'Sign in with your Claude account, or use your own Anthropic API key.'
    : 'Sign in with ChatGPT, or use your own OpenAI API key.'
}

/** The line under an AI's name: missing, signed out, or ready. */
export function agentStatusText(agent: AgentStatus): string {
  if (!agent.installed) return missingText(agent.id)
  if (agent.loggedIn === false) return needsAccessText(agent.id)
  return readyText(agent)
}

/** The account sign-in label, the same in Setup, Settings and the account menu. */
export function signInLabel(id: AgentId): string {
  if (id === 'claude') return 'Sign in with Claude'
  if (id === 'codex') return 'Sign in with ChatGPT'
  if (id === 'deepseek') return 'Sign in with DeepSeek'
  return 'Sign in with Google'
}
