import { useRef } from 'react'
import { cn } from '@renderer/lib/cn'

export interface TabItem<T extends string> {
  id: T
  label: string
}

/**
 * A segmented tab list, the shape the publish dialog uses for its address choice:
 * the selected tab is the only tab stop and the arrow keys, Home and End move
 * between tabs. Pair it with `TabPanel` for the content the tabs switch.
 */
export function TabList<T extends string>({
  id,
  items,
  value,
  onChange,
  label
}: {
  /** Ties the tabs to their panel; use the same value for both. */
  id: string
  items: readonly TabItem<T>[]
  value: T
  onChange: (id: T) => void
  label: string
}): React.JSX.Element {
  const buttons = useRef<Partial<Record<T, HTMLButtonElement | null>>>({})

  const pick = (next: T): void => {
    onChange(next)
    buttons.current[next]?.focus()
  }

  const move = (step: number): void => {
    const index = items.findIndex((item) => item.id === value)
    pick(items[(index + step + items.length) % items.length].id)
  }

  return (
    <div className="seg text" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            buttons.current[item.id] = el
          }}
          id={`${id}-tab-${item.id}`}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          aria-controls={`${id}-panel`}
          tabIndex={value === item.id ? 0 : -1}
          className={cn(value === item.id && 'on')}
          onClick={() => onChange(item.id)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault()
              move(1)
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault()
              move(-1)
            } else if (e.key === 'Home') {
              e.preventDefault()
              pick(items[0].id)
            } else if (e.key === 'End') {
              e.preventDefault()
              pick(items[items.length - 1].id)
            }
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

/** The content of one tab list: the panel the selected tab controls. */
export function TabPanel({
  id,
  tab,
  className,
  children
}: {
  id: string
  tab: string
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div
      id={`${id}-panel`}
      role="tabpanel"
      aria-labelledby={`${id}-tab-${tab}`}
      className={className}
    >
      {children}
    </div>
  )
}
