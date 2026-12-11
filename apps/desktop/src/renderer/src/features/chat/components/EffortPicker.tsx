import type { Effort } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { LEVELS } from '../lib/constants'
import { useEffortMenu } from '../hooks/useEffortMenu'

/** How hard the AI thinks before answering. */
export function EffortPicker({
  value,
  onChange
}: {
  value: Effort
  onChange: (e: Effort) => void
}): React.JSX.Element {
  const { open, setOpen, ref } = useEffortMenu()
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
