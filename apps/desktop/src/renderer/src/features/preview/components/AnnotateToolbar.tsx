import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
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
      className="absolute bottom-[14px] left-1/2 z-[11] flex -translate-x-1/2 items-center gap-[2px] rounded-[12px] border border-line bg-ink-2 p-1 whitespace-nowrap shadow-[0_16px_40px_-14px_var(--shade)]"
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
        className="gap-[2px]"
      >
        {TOOLS.map(([t, icon, label]) => (
          <ToggleGroupItem
            key={t}
            value={t}
            title={label}
            aria-label={label}
            className={ANNOTATE_TOOL}
          >
            <Icon name={icon} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Separator
        orientation="vertical"
        className="mx-1 h-[18px] bg-line data-[orientation=vertical]:h-[18px]"
      />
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
        className="h-[30px] px-2 text-[13px] text-text-muted"
        disabled={!count}
        onClick={onClear}
      >
        Clear
      </Button>
      <Separator
        orientation="vertical"
        className="mx-1 h-[18px] bg-line data-[orientation=vertical]:h-[18px]"
      />
      <Button
        size="sm"
        className="h-[30px] rounded-[8px] bg-brand px-3 text-[13px] font-medium text-ink hover:bg-brand/90"
        disabled={!count}
        onClick={onAttach}
      >
        {attachLabel}
      </Button>
      <Button variant="ghost" size="icon" title="Done" className={ANNOTATE_TOOL} onClick={onCancel}>
        <Icon name="close" />
      </Button>
    </div>
  )
}
