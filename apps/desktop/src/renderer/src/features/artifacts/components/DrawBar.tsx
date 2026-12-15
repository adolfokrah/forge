import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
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
  return (
    <div className="art-edits art-draw" onMouseDown={(e) => e.stopPropagation()}>
      <Icon name="edit" size={14} />
      {sketch ? `Drawing on “${frameName}”` : 'Draw on a frame: boxes, scribbles, arrows, words'}
      <input
        className="input art-draw-ask"
        placeholder="What should it become? (optional)"
        value={sketchAsk}
        onChange={(e) => setSketchAsk(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter' && sketch?.strokes.length) onDesign()
        }}
      />
      <span className="art-pens">
        <button
          type="button"
          className={cn('icon-btn', pen === 'move' && 'on')}
          title="Select: click a line or label to pick it, drag to move it, Delete to remove it"
          onClick={() => setPen('move')}
        >
          <Icon name="inspect" size={14} />
        </button>
        <button
          type="button"
          className={cn('icon-btn', pen === 'line' && 'on')}
          title="Pen: draw boxes, lines, arrows"
          onClick={() => setPen('line')}
        >
          <Icon name="edit" size={14} />
        </button>
        <button
          type="button"
          className={cn('icon-btn', pen === 'text' && 'on')}
          title="Text: click on the frame and type a label"
          onClick={() => setPen('text')}
        >
          <Icon name="text-size" size={14} />
        </button>
      </span>
      <span className="art-inks">
        {INKS.map((c) => (
          <button
            key={c}
            type="button"
            className={cn(c === ink && 'on')}
            style={{ background: c }}
            title="Ink"
            onClick={() => setInk(c)}
          />
        ))}
      </span>
      <Button variant="secondary" disabled={!sketch?.strokes.length} onClick={onUndo}>
        Undo
      </Button>
      <Button variant="secondary" onClick={onDiscard}>
        {sketch?.strokes.length ? 'Discard' : 'Done'}
      </Button>
      <Button disabled={!sketch?.strokes.length} onClick={onDesign}>
        <Icon name="sparkle" size={14} /> Turn into design
      </Button>
    </div>
  )
}
