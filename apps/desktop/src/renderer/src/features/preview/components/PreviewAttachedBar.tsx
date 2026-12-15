import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { BAR_BUTTON, PROBLEM_BAR } from '../lib/problem-classes'

/** Above the preview when it shows a server that was already running: Forge can run it instead. */
export function PreviewAttachedBar({
  port,
  onTakeOver
}: {
  port: number
  onTakeOver: () => void
}): React.JSX.Element {
  return (
    <div role="status" className={PROBLEM_BAR}>
      <Icon name="plug" className="size-[14px] flex-none text-paper" />
      <div className="min-w-0 flex-1 truncate">Using the server already running on port {port}</div>
      <Button
        variant="outline"
        size="sm"
        className={BAR_BUTTON}
        title="Close that server and let Forge run the preview, so Forge and the AI can see its errors"
        onClick={onTakeOver}
      >
        Let Forge run it
      </Button>
    </div>
  )
}
