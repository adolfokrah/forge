import { Icon } from '@renderer/components/ui/Icon'
import type { Spot } from '../types'

/** A plain element selected in a frame: make it a reusable component. */
export function ElementPanel({
  elSel,
  onBack,
  onMakeComponent
}: {
  elSel: Spot
  onBack: () => void
  onMakeComponent: () => void
}): React.JSX.Element {
  return (
    <div className="art-element">
      <h3>
        <Icon name="symbol-field" />
        {`<${elSel.tag}>`}
        <button type="button" className="icon-btn" title="Back to the frame" onClick={onBack}>
          <Icon name="close" size={13} />
        </button>
      </h3>
      {elSel.text && <div className="muted small art-element-text">{elSel.text}</div>}
      <button type="button" className="btn primary" onClick={onMakeComponent}>
        <Icon name="symbol-class" size={13} /> Make component
      </button>
      <div className="muted small">
        Turns this into a reusable component on the Components page, used here in its place.
      </div>
    </div>
  )
}
