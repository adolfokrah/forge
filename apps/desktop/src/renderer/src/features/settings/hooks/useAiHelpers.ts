import type { AgentStatus, ModelOption } from '@shared/models'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useCurrentModel, useModelOptions } from '@renderer/queries/models'
import { useModels } from '@renderer/stores/models'

/** The AI helpers on this computer, the default one, and the model Forge builds with. */
export function useAiHelpers(): {
  agents: AgentStatus[] | null
  checking: boolean
  detect: () => void
  def: AgentStatus | null
  options: ModelOption[] | null
  current: ModelOption | null
  select: (id: string) => void
} {
  const { agents, checking, detect } = useAgentList()
  const def = defaultAgent(agents)
  const { options } = useModelOptions()
  const current = useCurrentModel()
  const select = useModels((s) => s.select)
  return { agents, checking, detect, def, options, current, select }
}
