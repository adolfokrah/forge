import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { COLORS, TOOLS } from '../lib/annotate-paint'
import type { Tool } from '../types'

/** The floating bar while drawing: tools, colors, undo, Cancel and Attach. */
export function AnnotateToolbar({
  tool,
  color,
  undoDisabled,
  attachDisabled,
  onTool,
  onColor,
  onUndo,
  onCancel,
  onAttach
}: {
  tool: Tool
  color: string
  undoDisabled: boolean
  attachDisabled: boolean
  onTool: (tool: Tool) => void
  onColor: (color: string) => void
  onUndo: () => void
  onCancel: () => void
  onAttach: () => void
}): React.JSX.Element {
  return (
    <div className="annotate-toolbar" role="toolbar" aria-label="Draw on the page">
      <div className="seg">
        {TOOLS.map(([t, icon, label]) => (
          <button
            key={t}
            type="button"
            className={cn(tool === t && 'on')}
            title={label}
            onClick={() => onTool(t)}
          >
            <Icon name={icon} />
          </button>
        ))}
      </div>
      <div className="annotate-colors">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            title="Color"
            className={cn(color === c && 'on')}
            style={{ background: c }}
            onClick={() => onColor(c)}
          />
        ))}
      </div>
      <IconButton title="Undo (⌘Z)" disabled={undoDisabled} onClick={onUndo}>
        <Icon name="discard" />
      </IconButton>
      <span className="annotate-sep" />
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button disabled={attachDisabled} onClick={onAttach}>
        <Icon name="add" size={14} /> Attach to message
      </Button>
    </div>
  )
}
