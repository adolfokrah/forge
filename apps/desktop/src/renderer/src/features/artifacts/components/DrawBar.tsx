import {
  Cursor as MousePointer2,
  PencilSimpleLine as PenLine,
  TextT as Type
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { Separator } from '@renderer/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, BAR_DIVIDER, BAR_PRIMARY, DOCK_BUTTON, FIELD, FLOAT_BAR } from '../lib/classes'
import { INKS } from '../lib/constants'
import type { Sketch } from '../types'

/** The draw tool's bar: what it should become, pens, inks, Undo, Discard and Turn into design. */
export function DrawBar({
  sketch,
  frameName,
  sketchAsk,
  setSketchAsk,
  pen,
  setPen,
  ink,
  setInk,
  onUndo,
  onDiscard,
  onDesign
}: {
  sketch: Sketch | null
  /** The name of the frame being drawn on. */
  frameName: string
  sketchAsk: string
  setSketchAsk: (text: string) => void
  pen: 'line' | 'text' | 'move'
  setPen: (pen: 'line' | 'text' | 'move') => void
  ink: string
  setInk: (ink: string) => void
  onUndo: () => void
  onDiscard: () => void
  onDesign: () => void
}): React.JSX.Element {
  const drawn = !!sketch?.strokes.length
  return (
    <div
      data-board-panel
      className={cn(FLOAT_BAR, 'top-14 left-1/2 -translate-x-1/2')}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <span className="max-w-[200px] truncate">
        {sketch ? `Drawing on “${frameName}”` : 'Draw on a frame: boxes, scribbles, arrows, words'}
      </span>
      <Input
        aria-label="What should it become?"
        className={cn(FIELD, 'h-7 w-[200px]')}
        placeholder="What should it become? (optional)"
        value={sketchAsk}
        onChange={(e) => setSketchAsk(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter' && drawn) onDesign()
        }}
      />
      <ToggleGroup
        type="single"
        spacing={0.5}
        value={pen}
        onValueChange={(v) => v && setPen(v as 'line' | 'text' | 'move')}
      >
        <ToggleGroupItem
          value="move"
          className={cn(DOCK_BUTTON, 'size-7')}
          title="Select: click a line or label to pick it, drag to move it, Delete to remove it"
        >
          <MousePointer2 />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="line"
          className={cn(DOCK_BUTTON, 'size-7')}
          title="Pen: draw boxes, lines, arrows"
        >
          <PenLine />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="text"
          className={cn(DOCK_BUTTON, 'size-7')}
          title="Text: click on the frame and type a label"
        >
          <Type />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" spacing={1} value={ink} onValueChange={(v) => v && setInk(v)}>
        {INKS.map((c) => (
          <ToggleGroupItem
            key={c}
            value={c}
            title="Ink"
            className="size-4 min-w-0 rounded-full border border-line p-0 data-[state=on]:ring-2 data-[state=on]:ring-paper"
            style={{ background: c }}
          />
        ))}
      </ToggleGroup>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" className={BAR_ACTION} disabled={!drawn} onClick={onUndo}>
        Undo
      </Button>
      <Button variant="ghost" className={BAR_ACTION} onClick={onDiscard}>
        {drawn ? 'Discard' : 'Done'}
      </Button>
      <Button className={BAR_PRIMARY} disabled={!drawn} onClick={onDesign}>
        Turn into design
      </Button>
    </div>
  )
}
