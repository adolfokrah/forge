import { ArrowUp } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'

/** The round Send button, dimmed until there's something to send. */
export function DemoSendButton({ ready }: { ready: boolean }): React.JSX.Element {
  return (
    <Button
      size="icon"
      tabIndex={-1}
      disabled={!ready}
      className="size-7 rounded-full disabled:opacity-50"
      data-tour="send"
    >
      <ArrowUp className="size-[15px]" />
    </Button>
  )
}
