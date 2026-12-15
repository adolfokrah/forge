import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'

/** Text retyped in frames, waiting: send it to the AI or discard it. */
export function TextEditsBar({
  count,
  onSend,
  onDiscard
}: {
  count: number
  onSend: () => void
  onDiscard: () => void
}): React.JSX.Element {
  return (
    <div className="art-edits" onMouseDown={(e) => e.stopPropagation()}>
      <Icon name="edit" size={14} />
      {count === 1 ? '1 text change' : `${count} text changes`}
      <Button onClick={onSend}>Send to AI</Button>
      <Button variant="secondary" onClick={onDiscard}>
        Discard
      </Button>
    </div>
  )
}
