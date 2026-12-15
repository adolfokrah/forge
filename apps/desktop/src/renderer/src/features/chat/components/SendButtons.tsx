import { ArrowUp, Square } from '@phosphor-icons/react'
import type { ModelOption } from '@shared/models'
import { Button } from '@renderer/components/ui/button'

/** Send (a round paper button), or while the AI works: Stop, and Queue ↵ when there's text. */
export function SendButtons({
  working,
  text,
  model,
  blocked,
  submit,
  stop
}: {
  working: boolean
  text: string
  model: ModelOption | null
  blocked: boolean
  submit: () => void
  stop: () => void
}): React.JSX.Element {
  if (!working)
    return (
      <Button
        size="icon"
        title="Send (Enter)"
        aria-label="Send"
        disabled={!text.trim() || !model || blocked}
        onClick={submit}
        className="size-7 rounded-full"
      >
        <ArrowUp className="size-[15px]" />
      </Button>
    )
  return (
    <>
      <Button
        variant="outline"
        size="icon"
        title="Stop"
        aria-label="Stop the AI"
        onClick={stop}
        className="size-7 rounded-full"
      >
        <Square className="size-[9px] fill-current" />
      </Button>
      {text.trim() && (
        <Button
          title="Queue (Enter): sends when the AI finishes"
          disabled={!model || blocked}
          onClick={submit}
          className="h-7 rounded-full px-[10px] text-[13px] font-medium"
        >
          Queue ↵
        </Button>
      )}
    </>
  )
}
