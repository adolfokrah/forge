import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { useRemoveKey } from '../../hooks/useRemoveKey'

/** "Remove key" for a key added in Forge (AIs that take keys: Claude and Codex). */
export function RemoveKeyButton({
  agent,
  className
}: {
  agent: Extract<AgentStatus, { installed: true }>
  className?: string
}): React.JSX.Element | null {
  const { takesKeys, setApiKey } = useRemoveKey(agent.id)
  const id = agent.id
  if (!takesKeys || !agent.apiKey) return null
  return (
    <Button
      variant="ghost"
      size="sm"
      className={className}
      onClick={() => void setApiKey(id, null)}
    >
      Remove key
    </Button>
  )
}
