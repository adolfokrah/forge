import type { AgentId } from '@shared/models'
import { useHarnessInfo } from '@renderer/hooks/useHarnessInfo'
import { useSetup } from '@renderer/stores/setup'

/** Removes an API key added in Forge (Codex: signs out), for an AI that takes keys. */
export function useRemoveKey(agent: AgentId): {
  takesKeys: boolean
  setApiKey: (agent: AgentId, key: string | null) => Promise<string | null>
} {
  const { setApiKey } = useSetup()
  return { takesKeys: !!useHarnessInfo(agent)?.apiKey, setApiKey }
}
