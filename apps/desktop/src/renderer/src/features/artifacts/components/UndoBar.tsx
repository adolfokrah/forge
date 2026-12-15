import { Button } from '@renderer/components/ui/WorkbenchButton'

/** What was just deleted or tidied, with Undo. */
export function UndoBar({
  label,
  onUndo
}: {
  label: string
  onUndo: () => void
}): React.JSX.Element {
  return (
    <div className="art-undo" onMouseDown={(e) => e.stopPropagation()}>
      {label}
      <Button variant="secondary" onClick={onUndo}>
        Undo
      </Button>
    </div>
  )
}
