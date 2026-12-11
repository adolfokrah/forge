import { Icon } from '@renderer/components/ui/Icon'

/** "Saved" with a tick, once something has been saved. */
export function Saved({ at }: { at: number | null }): React.JSX.Element | null {
  return at ? (
    <span className="saved-note">
      <Icon name="check" size={12} /> Saved
    </span>
  ) : null
}
