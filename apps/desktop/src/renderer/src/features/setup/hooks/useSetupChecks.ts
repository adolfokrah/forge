import type { AgentStatus, ToolStatus } from '@shared/models'
import { useAgentList, defaultAgent } from '@renderer/queries/agents'
import { useSetupTools } from '@renderer/queries/setup'
import { setupComplete } from '@renderer/stores/setup'

/** The Welcome page's checks: build tools and AIs, whether setup is complete, and "Check again". */
export function useSetupChecks(): {
  agents: AgentStatus[] | null
  tools: ToolStatus[] | null
  checking: boolean
  error: string | null
  ready: AgentStatus | null
  complete: boolean
  recheck: () => void
} {
  const { agents, checking, error, detect } = useAgentList()
  // Checked again each time this page opens.
  const { tools, checkTools } = useSetupTools({ fresh: true })
  const ready = defaultAgent(agents)
  const complete = setupComplete(tools, !!ready)

  const recheck = (): void => {
    if (checking) return
    detect()
    checkTools()
  }

  return { agents, tools, checking, error, ready, complete, recheck }
}
