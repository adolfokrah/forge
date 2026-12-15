import { cn } from '@renderer/lib/cn'
import { Input } from '@renderer/components/ui/input'
import { AnnotateToolbar } from './components/AnnotateToolbar'
import { useAnnotateKeys } from './hooks/useAnnotateKeys'
import { useAnnotateOverlay } from './hooks/useAnnotateOverlay'
import { useAnnotateShapes } from './hooks/useAnnotateShapes'
import { useAttachDrawing } from './hooks/useAttachDrawing'
import { useCanvasFit } from './hooks/useCanvasFit'
import { attachLabel } from './lib/annotate-text'

/**
 * Annotate, drawing: marks and comments straight on a still picture of the preview, with
 * a floating toolbar. Adding them screenshots the preview with the marks on it.
 */
export function AnnotateOverlay({
  onCancel,
  onAttach,
  onPointAt
}: {
  onCancel: () => void
  /** Called with the toolbar hidden, so the screenshot shows only the page and the marks. */
  onAttach: () => Promise<void>
  /** Switches to pointing at elements of the live page. */
  onPointAt: () => void
}): React.JSX.Element {
  const { canvas } = useCanvasFit()
  const { tool, setTool, color } = useAnnotateOverlay()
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
  // A comment still being typed counts: adding it commits it first.
  const count = shapes.length + (typing?.text.trim() ? 1 : 0)

  return (
    <div className="absolute inset-0 z-10">
      <canvas
        ref={canvas}
        className={cn(
          'absolute inset-0 size-full cursor-crosshair',
          tool === 'text' && 'cursor-text'
        )}
        onMouseDown={(e) => tool === 'text' && e.preventDefault()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      {typing && (
        <Input
          className="absolute z-[11] h-[34px] w-[230px] rounded-[7px] border-text-faint bg-ink px-[9px] py-[7px] text-[12px] text-paper shadow-none placeholder:text-text-faint focus-visible:ring-0 md:text-[12px] dark:bg-ink"
          autoFocus
          placeholder="Type a comment, then Enter"
          style={{ left: typing.at.x, top: typing.at.y - 17 }}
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
          count={count}
          attachLabel={attachLabel(count)}
          onTool={setTool}
          onPointAt={onPointAt}
          onUndo={() => setShapes((s) => s.slice(0, -1))}
          onClear={() => setShapes([])}
          onCancel={onCancel}
          onAttach={() => void attach()}
        />
      )}
    </div>
  )
}
