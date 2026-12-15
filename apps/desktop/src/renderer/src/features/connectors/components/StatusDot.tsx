import { cn } from '@renderer/lib/cn'

/** A connector's state: a small dot (brand when connected, paper when it needs you) and words. */
export function StatusDot({
  tone,
  label
}: {
  tone: 'ok' | 'warn' | 'off'
  label: string
}): React.JSX.Element {
  return (
    <span className="inline-flex items-center gap-[7px] text-[13px] whitespace-nowrap text-text-muted">
      <i
        className={cn(
          'size-[7px] rounded-full',
          tone === 'ok' &&
            'bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)]',
          tone === 'warn' &&
            'bg-paper shadow-[0_0_0_3px_color-mix(in_srgb,var(--paper)_20%,transparent)]',
          tone === 'off' && 'bg-text-dim'
        )}
      />
      {label}
    </span>
  )
}
