import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { useRemoveKey } from '../hooks/useRemoveKey'

type Ready = Extract<AgentStatus, { installed: true }>

/** "Remove key" for a key added in Forge. */
export function RemoveKey({ agent }: { agent: Ready }): React.JSX.Element | null {
  const { setApiKey } = useRemoveKey()
  const id = agent.id
  if (id === 'deepseek' || !agent.apiKey) return null
  return (
    <Button variant="ghost" onClick={() => void setApiKey(id, null)}>
      {agent.id === 'codex' ? 'Sign out' : 'Remove key'}
    </Button>
  )
}
