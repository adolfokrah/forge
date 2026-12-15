import { Button } from '@renderer/components/ui/button'
import { ItemActions } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'

/** "Install" on the card of an AI that isn't on this computer yet. */
export function AgentInstallButton({
  installing,
  onInstall
}: {
  installing: boolean
  onInstall: () => void
}): React.JSX.Element {
  return (
    <ItemActions>
      <Button
        size="sm"
        className="h-[30px] px-[14px] text-[12px] font-medium"
        disabled={installing}
        onClick={onInstall}
      >
        {installing && <Spinner className="size-3" />}
        Install
      </Button>
    </ItemActions>
  )
}
