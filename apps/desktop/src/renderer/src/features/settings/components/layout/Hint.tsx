import { cn } from '@renderer/lib/cn'

/** Small print under a box on a Settings page. */
export function Hint({
  className,
  children
}: {
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <p className={cn('mt-[10px] text-[12px] leading-[1.5] text-text-faint', className)}>
      {children}
    </p>
  )
}
