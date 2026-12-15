import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'

/** While the AI turns a sketch into a design: the drawing can be hidden. */
export function SketchSendingBar({ onHide }: { onHide: () => void }): React.JSX.Element {
  return (
    <div className="art-edits art-draw" onMouseDown={(e) => e.stopPropagation()}>
      <Icon name="loading" spin size={14} />
      Turning your sketch into a design…
      <Button variant="secondary" onClick={onHide}>
        Hide sketch
      </Button>
    </div>
  )
}
