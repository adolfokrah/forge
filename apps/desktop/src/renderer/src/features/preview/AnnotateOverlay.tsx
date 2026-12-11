import { cn } from '@renderer/lib/cn'
import { AnnotateToolbar } from './components/AnnotateToolbar'
import { useAnnotateKeys } from './hooks/useAnnotateKeys'
import { useAnnotateOverlay } from './hooks/useAnnotateOverlay'
import { useAnnotateShapes } from './hooks/useAnnotateShapes'
import { useAttachDrawing } from './hooks/useAttachDrawing'
import { useCanvasFit } from './hooks/useCanvasFit'

/**
 * Draw straight on top of the live preview: arrows, boxes, pen and text notes,
 * with a floating toolbar. "Attach" screenshots the preview with the drawing on it.
 */
export function AnnotateOverlay({
  onCancel,
  onAttach
}: {
  onCancel: () => void
  /** Called with the toolbar hidden, so the screenshot shows only the page and the drawing. */
  onAttach: () => Promise<void>
}): React.JSX.Element {
  const { canvas } = useCanvasFit()
  const { tool, setTool, color, setColor } = useAnnotateOverlay()
  const {
    shapes,
    setShapes,
    typing,
    setTyping,
    commitText,
    onPointerDown,
    onPointerMove,
    onPointerUp
  } = useAnnotateShapes(canvas, tool, color)
  useAnnotateKeys(onCancel, typing, setShapes)
  const { capturing, attach } = useAttachDrawing(commitText, onAttach)

  return (
    <div className="annotate-layer">
      <canvas
        ref={canvas}
        className={cn('annotate-live', tool === 'text' && 'text-tool')}
        onMouseDown={(e) => tool === 'text' && e.preventDefault()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      {typing && (
        <input
          className="input annotate-text"
          autoFocus
          placeholder="Type a note, then Enter"
          style={{ left: typing.at.x, top: typing.at.y - 14, color }}
          value={typing.text}
          onChange={(e) => setTyping({ ...typing, text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText()
            if (e.key === 'Escape') setTyping(null)
          }}
          ref={(el) => {
            if (el) requestAnimationFrame(() => el.focus())
          }}
          onBlur={commitText}
        />
      )}
      {!capturing && (
        <AnnotateToolbar
          tool={tool}
          color={color}
          undoDisabled={!shapes.length}
          attachDisabled={!shapes.length && !typing}
          onTool={setTool}
          onColor={setColor}
          onUndo={() => setShapes((s) => s.slice(0, -1))}
          onCancel={onCancel}
          onAttach={() => void attach()}
        />
      )}
    </div>
  )
}
