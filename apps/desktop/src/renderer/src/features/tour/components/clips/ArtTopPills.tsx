import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { TOP_BUTTON } from '@renderer/features/artifacts/lib/classes'
import { cn } from '@renderer/lib/cn'

const PILLS = [
  { icon: 'symbol-color', label: 'Match my site’s style' },
  { icon: 'symbol-class', label: 'Make components' }
] as const

/** The board's top right, as the app shows it: the site style and components syncs. */
export function ArtTopPills(): React.JSX.Element {
  return (
    <div className="absolute top-3 right-3 z-[36] flex gap-1.5">
      {PILLS.map((p) => (
        <span
          key={p.label}
          className={cn(TOP_BUTTON, 'inline-flex items-center whitespace-nowrap')}
        >
          <Icon name={p.icon} size={14} />
          {p.label}
          <ChevronDown className="size-2.5 text-text-faint" />
        </span>
      ))}
    </div>
  )
}
