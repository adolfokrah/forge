import { Card } from '@renderer/components/ui/card'
import { cn } from '@renderer/lib/cn'
import { PANEL } from '../lib/analytics-classes'

/** A box on the Analytics tab (frames: .w3): a small title, something beside it, content. */
export function AnalyticsPanel({
  title,
  aside,
  className,
  children
}: {
  title: string
  aside?: React.ReactNode
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <Card className={cn(PANEL, className)}>
      <div className="mb-2 flex justify-between text-[13px] font-medium">
        {title}
        {aside}
      </div>
      {children}
    </Card>
  )
}
