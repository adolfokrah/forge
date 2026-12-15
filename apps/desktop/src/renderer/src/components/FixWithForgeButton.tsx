import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'

/** "Let Forge fix it": hands a problem (and what Forge saw) to the AI in the chat. */
export function FixWithForgeButton({
  projectId,
  problem,
  details,
  onAsked
}: {
  projectId: string
  problem: string
  /** Logs or an error to pass along, read when the button is pressed. */
  details?: () => string
  /** After the request went to the chat (e.g. close the dialog it was in). */
  onAsked?: () => void
}): React.JSX.Element | null {
  const { askToFix, canAsk } = useAskForgeToFix(projectId)
  if (!canAsk) return null
  return (
    <Button
      size="sm"
      onClick={() => {
        askToFix(problem, details?.())
        onAsked?.()
      }}
    >
      <Icon name="sparkle" className="size-3.5" /> Let Forge fix it
    </Button>
  )
}
