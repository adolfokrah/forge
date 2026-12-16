import { Button } from '@renderer/components/ui/button'

const ACTION =
  'h-auto px-0 py-0 text-[13px] font-normal text-text-faint hover:bg-transparent hover:text-paper'

/** The Copy · Retry · when row's look, under a finished reply (.acts). */
export function ReplyActionsView({
  copy,
  copied,
  retry,
  canRetry,
  ago
}: {
  copy: () => void
  copied: boolean
  retry: () => void
  canRetry: boolean
  ago: string | null
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-[12px] text-[13px] text-text-faint">
      <Button variant="ghost" size="xs" className={ACTION} title="Copy the reply" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className={ACTION}
        title="Ask the same thing again"
        disabled={!canRetry}
        onClick={retry}
      >
        Retry
      </Button>
      {ago && <span>{ago}</span>}
    </div>
  )
}
