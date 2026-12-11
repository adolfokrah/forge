import type { Rect, View } from '../types'

/** The box being dragged on the board to select frames. */
export function SelectionBox({ box, view }: { box: Rect; view: View }): React.JSX.Element {
  return (
    <div
      className="art-box"
      style={{
        left: view.x + box.x * view.z,
        top: view.y + box.y * view.z,
        width: box.w * view.z,
        height: box.h * view.z
      }}
    />
  )
}
