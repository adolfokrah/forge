import type { LucideIcon } from 'lucide-react'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { cn } from '@renderer/lib/cn'
import { IconTile } from './IconTile'

/** A Settings list with nothing in it yet: an icon, what goes here, and how to add one. */
export function SettingsEmpty({
  icon,
  title,
  className,
  children,
  action
}: {
  icon: LucideIcon
  title: string
  className?: string
  /** What goes here, in a line or two. */
  children: React.ReactNode
  action?: React.ReactNode
}): React.JSX.Element {
  return (
    <Empty
      className={cn(
        'gap-3 rounded-[12px] border border-dashed border-line-strong bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--paper)_5%,transparent),transparent_70%)] px-6 py-9',
        className
      )}
    >
      <EmptyHeader className="gap-2">
        <EmptyMedia>
          <IconTile icon={icon} size="lg" />
        </EmptyMedia>
        <EmptyTitle className="text-[15px] font-medium text-paper">{title}</EmptyTitle>
        <EmptyDescription className="max-w-[44ch] text-[13.5px] leading-[1.55] text-text-faint">
          {children}
        </EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
