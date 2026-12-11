import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { pickCountText } from '../lib/preview-text'

/** The floating bar while selecting parts of the page: count, Clear, Cancel and Attach. */
export function PickToolbar({
  pickedCount,
  onClear,
  onCancel,
  onFinish
}: {
  pickedCount: number
  onClear: () => void
  onCancel: () => void
  onFinish: () => void
}): React.JSX.Element {
  return (
    <div
      className="annotate-toolbar pick-toolbar"
      role="toolbar"
      aria-label="Select parts of the page"
    >
      <span className="pick-count">{pickCountText(pickedCount)}</span>
      <span className="annotate-sep" />
      <Button variant="secondary" disabled={!pickedCount} onClick={onClear}>
        Clear
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button disabled={!pickedCount} onClick={onFinish}>
        <Icon name="add" size={14} /> Attach to message
      </Button>
    </div>
  )
}
