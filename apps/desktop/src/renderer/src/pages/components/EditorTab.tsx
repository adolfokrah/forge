import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** One tab in the project's editor tab bar; badges and buttons go in `children`. */
export function EditorTab({
  icon,
  label,
  selected,
  onSelect,
  children
}: {
  icon: string
  label: string
  selected: boolean
  onSelect: () => void
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div
      role="tab"
      aria-selected={selected}
      className={cn('tab', selected && 'active')}
      onClick={onSelect}
    >
      <Icon name={icon} />
      {label}
      {children}
    </div>
  )
}
