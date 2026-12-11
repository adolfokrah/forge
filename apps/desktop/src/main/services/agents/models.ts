import type { AgentStatus, ModelOption } from '@shared/models'
import { getUserEnv } from './shell-env'
import { agentProgram } from './locations'
import { withAppServer } from './codex/app-server'

// Claude Code has no "list models" command, so its picker entries are fixed.
// The aliases always resolve to the newest model of each tier; Fable has no alias yet,
// so it goes by its full model ID. The first entry is the default for new users.
const CLAUDE_MODELS: [id: string, label: string][] = [
  ['opus', 'Claude Opus 5.5'],
  ['claude-fable-5-1', 'Claude Fable 5.1'],
  ['sonnet', 'Claude Sonnet 5.5'],
  ['haiku', 'Claude Haiku 4.5']
]

interface CodexModel {
  id: string
  displayName: string
  hidden: boolean
}

function unavailableNote(agent: AgentStatus | undefined, product: string): string | null {
  if (!agent?.installed) return `Set up ${product} in Settings › AI to use these models`
  if (agent.loggedIn === false)
    return `Give Forge access to ${product} in Settings › AI to use these models`
  return null
}

export function claudeOptions(agent: AgentStatus | undefined): ModelOption[] {
  const note = unavailableNote(agent, 'Claude')
  return CLAUDE_MODELS.map(([id, label]) => ({
    id,
    label,
    family: 'claude',
    agent: 'claude',
    available: note === null,
    note
  }))
}

export function gptOptions(models: CodexModel[]): ModelOption[] {
  return models
    .filter((m) => !m.hidden)
    .map((m) => ({
      id: m.id,
      label: m.displayName,
      family: 'gpt',
      agent: 'codex',
      available: true,
      note: null
    }))
}

async function listGpt(agent: AgentStatus | undefined): Promise<ModelOption[]> {
  const note = unavailableNote(agent, 'ChatGPT')
  const placeholder: ModelOption[] = [
    { id: 'gpt', label: 'GPT models', family: 'gpt', agent: 'codex', available: false, note }
  ]
  if (note || !agent?.installed) return placeholder

  try {
    const prog = await agentProgram('codex', await getUserEnv())
    if (!prog) return placeholder
    const res = await withAppServer(prog.bin, prog.env, (s) =>
      s.request<{ data: CodexModel[] }>('model/list', {})
    )
    const options = gptOptions(res.data)
    return options.length ? options : placeholder
  } catch {
    return [{ ...placeholder[0], note: "Couldn't load GPT models. Try again." }]
  }
}

export async function listModels(agents: AgentStatus[]): Promise<ModelOption[]> {
  const byId = (id: AgentStatus['id']): AgentStatus | undefined => agents.find((a) => a.id === id)
  return [...claudeOptions(byId('claude')), ...(await listGpt(byId('codex')))]
}
