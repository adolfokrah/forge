import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { cn } from '@renderer/lib/cn'
import { BAR_DIVIDER, FLOAT_ACTION, TOOL_BAR } from '@renderer/features/artifacts/lib/classes'
import { TOOLS } from '../lib/annotate-paint'
import { ANNOTATE_TOOL } from '../lib/address-classes'
import type { Tool } from '../types'

/**
 * Annotate's floating toolbar (frames split-annotate: .atools): point at an element, draw,
 * box, comment; Undo and Clear; add the marked-up page to the chat; Done.
 */
export function AnnotateToolbar({
  tool,
  count,
  attachLabel,
  onTool,
  onPointAt,
  onUndo,
  onClear,
  onCancel,
  onAttach
}: {
  tool: Tool
  /** Marks drawn so far. */
  count: number
  attachLabel: string
  onTool: (tool: Tool) => void
  onPointAt: () => void
  onUndo: () => void
  onClear: () => void
  onCancel: () => void
  onAttach: () => void
}): React.JSX.Element {
  return (
    <div
      role="toolbar"
      aria-label="Annotate the page"
      className={cn(
        TOOL_BAR,
        'absolute bottom-[14px] left-1/2 z-[11] -translate-x-1/2 whitespace-nowrap'
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        title="Point at an element"
        className={ANNOTATE_TOOL}
        onClick={onPointAt}
      >
        <Icon name="inspect" />
      </Button>
      <ToggleGroup
        type="single"
        value={tool}
        onValueChange={(v) => v && onTool(v as Tool)}
        className="gap-0.5"
      >
        {TOOLS.map(([t, icon, label]) => (
          <ToggleGroupItem
            key={t}
            value={t}
            title={label}
            aria-label={label}
            className={ANNOTATE_TOOL}
          >
            <Icon name={icon} weight={tool === t ? 'fill' : 'regular'} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button
        variant="ghost"
        size="icon"
        title="Undo (⌘Z)"
        className={ANNOTATE_TOOL}
        disabled={!count}
        onClick={onUndo}
      >
        <Icon name="discard" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-[13px] text-text-muted"
        disabled={!count}
        onClick={onClear}
      >
        Clear
      </Button>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" className={FLOAT_ACTION} disabled={!count} onClick={onAttach}>
        <Icon name="comment-discussion" />
        {attachLabel}
      </Button>
      <Button variant="ghost" size="icon" title="Done" className={ANNOTATE_TOOL} onClick={onCancel}>
        <Icon name="close" />
      </Button>
    </div>
  )
}
