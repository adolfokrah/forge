import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { useRemoveKey } from '../../hooks/useRemoveKey'

/** "Remove key" for a key added in Forge (Claude and Codex only). */
export function RemoveKeyButton({
  agent,
  className
}: {
  agent: Extract<AgentStatus, { installed: true }>
  className?: string
}): React.JSX.Element | null {
  const { setApiKey } = useRemoveKey()
  const id = agent.id
  if (id === 'deepseek' || id === 'antigravity' || !agent.apiKey) return null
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
