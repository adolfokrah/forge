import type { AgentStatus, ModelOption } from '@shared/models'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useCurrentModel, useModelOptions } from '@renderer/queries/models'
import { useModels } from '@renderer/stores/models'

/** The AI helpers on this computer, the default one, and the model new chats start with. */
export function useAiHelpers(): {
  agents: AgentStatus[] | null
  checking: boolean
  detect: () => void
  def: AgentStatus | null
  /** The models that can be picked now. */
  models: ModelOption[]
  current: ModelOption | null
  select: (id: string) => void
} {
  const { agents, checking, detect } = useAgentList()
  const def = defaultAgent(agents)
  const { options } = useModelOptions()
  const current = useCurrentModel()
  const select = useModels((s) => s.select)
  const models = (options ?? []).filter((m) => m.available)
  return { agents, checking, detect, def, models, current, select }
}
