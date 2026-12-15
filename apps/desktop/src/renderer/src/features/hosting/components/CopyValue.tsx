import { Check, Copy } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useCopyText } from '../hooks/useCopyText'

/** One value in the records table: a click copies just it, with a tick for a moment. */
export function CopyValue({
  text,
  mono = false,
  title
}: {
  text: string
  mono?: boolean
  title?: string
}): React.JSX.Element {
  const { done, copy } = useCopyText()
  return (
    <Button
      variant="ghost"
      title={title ?? `Copy ${text}`}
      aria-label={`Copy ${text}`}
      onClick={() => copy(text)}
      className={cn(
        'group/cv relative -mx-1.5 h-auto w-[calc(100%+12px)] items-start justify-between gap-2 rounded-[6px] px-1.5 py-1 text-left has-[>svg]:px-1.5 font-normal whitespace-normal text-paper hover:bg-ink-3',
        mono && 'font-mono text-[12.5px]'
      )}
    >
      <span className="min-w-0 break-all">{text}</span>
      {/* The icon's spot is always there, so copying never re-wraps the text. */}
      {done ? (
        <Check className="mt-0.5 size-3.5 shrink-0 text-git-added-fg" weight="bold" />
      ) : (
        <Copy className="mt-0.5 size-3.5 shrink-0 text-text-faint opacity-0 group-hover/cv:opacity-100" />
      )}
      {done && (
        <span
          role="status"
          className="pointer-events-none absolute -top-6 right-0 rounded-[6px] border border-line bg-ink-3 px-1.5 py-0.5 font-sans text-[11.5px] text-paper"
        >
          Copied
        </span>
      )}
    </Button>
  )
}
