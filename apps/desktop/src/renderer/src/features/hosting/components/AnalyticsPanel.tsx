import { Card } from '@renderer/components/ui/card'
import { cn } from '@renderer/lib/cn'
import { PANEL } from '../lib/analytics-classes'

/** A box on the Analytics tab (frames: .w3): a small title, something beside it, content. */
export function AnalyticsPanel({
  title,
  sub,
  aside,
  className,
  children
}: {
  title: string
  /** A quiet word after the title ("per day"). */
  sub?: string
  aside?: React.ReactNode
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <Card className={cn(PANEL, className)}>
      <div className="mb-2 flex min-w-0 items-center gap-2 text-[13px] font-medium">
        <span className="flex-none whitespace-nowrap">{title}</span>
        {sub && (
          <span className="min-w-0 truncate font-normal text-text-faint" title={sub}>
            {sub}
          </span>
        )}
        {aside && <span className="ml-auto flex-none">{aside}</span>}
      </div>
      {children}
    </Card>
  )
}
