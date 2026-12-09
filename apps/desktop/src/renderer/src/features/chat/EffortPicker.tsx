import { useEffect, useRef, useState } from 'react'
import type { Effort } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

const LEVELS: { id: Effort; label: string; hint: string }[] = [
  { id: 'low', label: 'Quick', hint: 'Small changes. Fastest, uses the least of your plan.' },
  { id: 'medium', label: 'Balanced', hint: 'Good for most requests.' },
  { id: 'high', label: 'Thorough', hint: 'Big or tricky changes. Slower, uses more of your plan.' }
]

/** How hard the AI thinks before answering. */
export function EffortPicker({
  value,
  onChange
}: {
  value: Effort
  onChange: (e: Effort) => void
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const current = LEVELS.find((l) => l.id === value) ?? LEVELS[1]
  return (
    <div className="model-picker" ref={ref}>
      <button
        type="button"
        className="composer-opt"
        title={`Effort: ${current.label}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="dashboard" size={14} />
        {current.label}
      </button>
      {open && (
        <div className="menu up left" role="listbox" aria-label="Effort">
          <div className="menu-label">How hard should the AI think?</div>
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              role="option"
              aria-selected={l.id === value}
              className="menu-row"
              onClick={() => {
                onChange(l.id)
                setOpen(false)
              }}
            >
              <Icon name={l.id === value ? 'check' : 'blank'} size={14} />
              <span className="menu-text">
                {l.label}
                <small>{l.hint}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
