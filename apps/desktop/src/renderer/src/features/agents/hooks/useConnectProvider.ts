import { useState } from 'react'
import type { AgentId, ProviderOption } from '@shared/models'
import { useHarnessInfo } from '@renderer/hooks/useHarnessInfo'
import { loginTarget } from '@renderer/lib/agent-login'
import { useSetup } from '@renderer/stores/setup'
import { providerGroups } from '../lib/provider-groups'

/** "Connect a provider" for an AI that reaches many (OpenCode): its choices, and connecting one. */
export function useConnectProvider(agent: AgentId): {
  /** Null when this AI has no providers to connect. */
  groups: { plans: ProviderOption[]; keys: ProviderOption[] } | null
  /** Waiting for the person to finish in the terminal. */
  waiting: boolean
  /** The command to run by hand, when Forge couldn't open a terminal. */
  command: string | null
  connect: (provider: string) => void
} {
  const info = useHarnessInfo(agent)
  const connectProvider = useSetup((s) => s.connectProvider)
  const waiting = useSetup((s) => s.progress[loginTarget(agent)]?.state === 'waiting')
  const [command, setCommand] = useState<string | null>(null)
  return {
    groups: info?.providers ? providerGroups(info.providers) : null,
    waiting,
    command,
    connect: (provider) => void connectProvider(agent, provider).then(setCommand)
  }
}
