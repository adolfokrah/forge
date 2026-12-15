import type { Rect, View } from '../types'

/** The box being dragged on the board to select frames. */
export function SelectionBox({ box, view }: { box: Rect; view: View }): React.JSX.Element {
  return (
    <div
      className="pointer-events-none absolute z-[14] border border-brand bg-brand/10"
      style={{
        left: view.x + box.x * view.z,
        top: view.y + box.y * view.z,
        width: box.w * view.z,
        height: box.h * view.z
      }}
    />
  )
}
