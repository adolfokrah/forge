import type { AgentStatus } from '@shared/models'

// Wording for how each AI is reached (see AgentAccess.tsx).

type Ready = Extract<AgentStatus, { installed: true }>

export const AGENT_NAMES: Record<AgentStatus['id'], string> = {
  claude: 'Claude',
  codex: 'ChatGPT (Codex)',
  deepseek: 'DeepSeek'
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
  return agent.billing === 'api-key'
    ? 'Ready · uses your OpenAI API key'
    : 'Ready · signed in with ChatGPT'
}

/** How to give an AI access, for one that is set up but signed out. */
export function needsAccessText(id: AgentStatus['id']): string {
  if (id === 'deepseek') return 'Sign in with your DeepSeek account.'
  return id === 'claude'
    ? 'Sign in with your Claude account, or use your own Anthropic API key.'
    : 'Sign in with ChatGPT, or use your own OpenAI API key.'
}
