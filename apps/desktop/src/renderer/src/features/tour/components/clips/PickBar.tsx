import { Icon } from '@renderer/components/ui/Icon'
import { pickCountText } from '@renderer/features/preview/lib/preview-text'

/** The Select tool's bar over the preview, as the app shows it. */
export function PickBar({ picked }: { picked: number }): React.JSX.Element {
  return (
    <div className="annotate-toolbar pick-toolbar" role="toolbar">
      <span className="pick-count">{pickCountText(picked)}</span>
      <span className="annotate-sep" />
      <span className="btn secondary">Clear</span>
      <span className="btn secondary">Cancel</span>
      <span className="btn" data-tour="pick-attach">
        <Icon name="add" size={14} /> Attach to message
      </span>
    </div>
  )
}
