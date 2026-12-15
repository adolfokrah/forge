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
      className="absolute z-[7] min-w-40 border border-dashed border-brand bg-white/90 px-1 py-0.5 font-['Comic_Sans_MS','Marker_Felt','Segoe_Print',sans-serif] outline-none"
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
