import type { AgentId, AgentStatus, AgentUsage, ModelOption } from '@shared/models'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useCurrentModel, useModelOptions } from '@renderer/queries/models'
import { useAgentUsage } from '@renderer/queries/usage'
import { useModels } from '@renderer/stores/models'

/** The AI helpers on this computer, the default one, how much of each plan is used, and the model new chats start with. */
export function useAiHelpers(): {
  agents: AgentStatus[] | null
  checking: boolean
  detect: () => void
  def: AgentStatus | null
  usage: Partial<Record<AgentId, AgentUsage>>
  /** The models that can be picked now. */
  models: ModelOption[]
  current: ModelOption | null
  select: (id: string) => void
} {
  const { agents, checking, detect } = useAgentList()
  const { options } = useModelOptions()
  const current = useCurrentModel()
  // The default is the AI of the model new chats start with (its card says so), else Forge's pick.
  const def =
    agents?.find((a) => a.id === current?.agent && a.installed && a.loggedIn !== false) ??
    defaultAgent(agents)
  const select = useModels((s) => s.select)
  const { usage } = useAgentUsage()
  const models = (options ?? []).filter((m) => m.available)
  return { agents, checking, detect, def, usage, models, current, select }
}
