import { Icon } from '@renderer/components/ui/Icon'

/** A placeholder setup row while Forge is still checking. */
export function CheckingRow({ label }: { label: string }): React.JSX.Element {
  return (
    <div className="check-item">
      <Icon name="loading" spin />
      <div>
        <div className="name">{label}</div>
      </div>
      <span />
    </div>
  )
}
