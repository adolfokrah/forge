import { cn } from '@renderer/lib/cn'

/** Where something stands, as a dot and a word: ok (brand), waiting (paper), off, or gone (a ring). */
export function StatusDot({
  tone,
  children
}: {
  tone: 'ok' | 'warn' | 'off' | 'gone'
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <span className="inline-flex items-center gap-[7px] text-[12px] whitespace-nowrap text-text-muted">
      <i
        aria-hidden
        className={cn(
          'size-[7px] shrink-0 rounded-full',
          tone === 'ok' && 'bg-brand',
          tone === 'warn' && 'bg-paper',
          tone === 'off' && 'bg-text-faint',
          tone === 'gone' && 'border-[1.5px] border-text-muted'
        )}
      />
      {children}
    </span>
  )
}
