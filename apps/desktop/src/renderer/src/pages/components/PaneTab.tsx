import { X } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { TabsTrigger } from '@renderer/components/ui/tabs'
import { cn } from '@renderer/lib/cn'
import type { TabDrag } from '../hooks/useTabOrder'

/**
 * One browser-style tab in the pane's row (frames: .bt): icon, label, a close × that shows
 * on hover and on the open tab, and a thin line between neighbours.
 */
export function PaneTab({
  value,
  icon,
  label,
  title,
  selected,
  tool = false,
  badge,
  drag,
  onClose
}: {
  value: string
  icon: React.ReactNode
  label: string
  title?: string
  selected: boolean
  /** Tool tabs (Code, History…) keep their whole name; site tabs give way instead. */
  tool?: boolean
  badge?: React.ReactNode
  /** Dragging the tab to another place in the row. */
  drag?: TabDrag
  onClose?: () => void
}): React.JSX.Element {
  return (
    <div
      data-on={selected}
      draggable={drag?.draggable}
      onDragStart={drag?.onDragStart}
      onDragOver={drag?.onDragOver}
      onDragLeave={drag?.onDragLeave}
      onDrop={drag?.onDrop}
      onDragEnd={drag?.onDragEnd}
      className={cn(
        'app-no-drag',
        drag?.dragging && 'opacity-40',
        drag?.over && 'shadow-[inset_2px_0_0_var(--brand)]',
        'group/tab relative flex h-[30px] min-w-9 flex-[0_1_auto] items-center rounded-[8px] text-text-muted hover:bg-ink-3/60 hover:text-paper data-[on=true]:bg-ink-3 data-[on=true]:text-paper data-[on=true]:shadow-[inset_0_0_0_1px_var(--line-strong)]',
        "before:absolute before:top-2 before:bottom-2 before:-left-[2px] before:w-px before:bg-line before:content-[''] first:before:hidden data-[on=true]:before:hidden [[data-on=true]+&]:before:hidden",
        tool ? 'shrink-0' : 'max-w-[220px] min-w-[90px]'
      )}
    >
      <TabsTrigger
        value={value}
        title={title ?? label}
        className="h-full min-w-0 flex-auto justify-start gap-[7px] rounded-[8px] border-0 py-0 pr-2 pl-[10px] text-[13.5px] font-normal text-inherit shadow-none group-data-[orientation=horizontal]/tabs:after:hidden hover:text-inherit data-[state=active]:bg-transparent data-[state=active]:text-inherit dark:text-inherit dark:hover:text-inherit dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-inherit [&_svg:not([class*='size-'])]:size-[14px]"
      >
        {icon}
        <span className="truncate">{label}</span>
        {badge}
        {onClose && <span className="w-4 flex-none" />}
      </TabsTrigger>
      {onClose && (
        <Button
          variant="ghost"
          size="icon-xs"
          title="Close tab"
          aria-label={`Close ${label}`}
          className="absolute top-[7px] right-2 size-4 rounded-[4px] text-text-faint opacity-0 group-hover/tab:opacity-100 group-data-[on=true]/tab:opacity-100 hover:bg-ink-3 [&_svg:not([class*='size-'])]:size-3"
          onClick={onClose}
        >
          <X />
        </Button>
      )}
    </div>
  )
}
