import type { ArtifactFrame } from '@shared/models'
import type { useSketch } from '../hooks/useSketch'
import type { Tool } from '../types'
import { DrawBar } from './DrawBar'
import { SketchSendingBar } from './SketchSendingBar'

/** The draw tool's bar while drawing, or the bar while the AI turns the sketch into a design. */
export function SketchBars({
  tool,
  sketching,
  shown,
  onDiscard,
  onDesign
}: {
  tool: Tool
  sketching: ReturnType<typeof useSketch>
  shown: ArtifactFrame[]
  onDiscard: () => void
  onDesign: () => void
}): React.JSX.Element {
  const { sketch, setSketch } = sketching
  return (
    <>
      {sketch?.sent !== undefined && <SketchSendingBar onHide={() => setSketch(null)} />}
      {(tool === 'draw' || sketch) && sketch?.sent === undefined && (
        <DrawBar
          sketch={sketch}
          frameName={sketch ? (shown.find((f) => f.id === sketch.frame)?.name ?? '') : ''}
          sketchAsk={sketching.sketchAsk}
          setSketchAsk={sketching.setSketchAsk}
          pen={sketching.pen}
          setPen={sketching.setPen}
          ink={sketching.ink}
          setInk={sketching.setInk}
          onUndo={sketching.undoStroke}
          onDiscard={onDiscard}
          onDesign={onDesign}
        />
      )}
    </>
  )
}
