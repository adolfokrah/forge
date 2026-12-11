import { Icon } from '@renderer/components/ui/Icon'
import { STARTERS } from '../lib/home'

/** Example projects under Home's prompt; one click fills the box. */
export function StarterChips({ onPick }: { onPick: (prompt: string) => void }): React.JSX.Element {
  return (
    <div className="templates">
      {STARTERS.map(([icon, label, example]) => (
        <button key={label} type="button" className="chip" onClick={() => onPick(example)}>
          <Icon name={icon} size={14} /> {label}
        </button>
      ))}
    </div>
  )
}
