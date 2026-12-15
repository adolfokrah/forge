import { Alert, AlertDescription, AlertTitle } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'

/** On Overview while an added connector still needs keys or a sign-in: says so, and goes to Settings. */
export function FinishSetupNotice({
  name,
  onFinish
}: {
  name: string
  onFinish: () => void
}): React.JSX.Element {
  return (
    <Alert className="mb-[14px] flex items-center gap-3 rounded-[10px] border-line-strong bg-ink-3 px-3 py-[10px]">
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-git-modified-fg" />
      <div className="min-w-0 flex-1">
        <AlertTitle className="text-[14px] font-medium text-paper">
          Finish connecting {name}
        </AlertTitle>
        <AlertDescription className="text-[13px] text-text-faint">
          It’s added, but needs your sign-in or key before the AI can use it.
        </AlertDescription>
      </div>
      <Button size="sm" onClick={onFinish}>
        Finish setup
      </Button>
    </Alert>
  )
}
