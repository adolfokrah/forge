import type { Typing } from '../types'

/** The draw tool's label being typed on a frame: Enter or a click elsewhere adds it. */
export function SketchLabelInput({
  typing,
  ink,
  z,
  onChange,
  onKeyDown,
  onDone
}: {
  typing: Typing
  ink: string
  z: number
  onChange: (t: Typing) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onDone: () => void
}): React.JSX.Element {
  return (
    <input
      className="art-sketch-type"
      autoFocus
      placeholder="Type, then Enter"
      value={typing.value}
      style={{
        left: typing.x,
        top: typing.y,
        color: ink,
        fontSize: Math.max(14, 18 / z)
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onChange={(e) => onChange({ ...typing, value: e.target.value })}
      onKeyDown={onKeyDown}
      onBlur={onDone}
    />
  )
}
