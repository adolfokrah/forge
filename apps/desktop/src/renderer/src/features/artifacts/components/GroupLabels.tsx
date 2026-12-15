import type { GroupLabel } from '../lib/board-marks'

/** The group names over the board's rows of frames (frames: .gl). */
export function GroupLabels({
  labels,
  k
}: {
  labels: GroupLabel[]
  /** 1 / zoom: labels keep their size on screen. */
  k: number
}): React.JSX.Element {
  return (
    <>
      {labels.map((l) => (
        <span
          key={l.group}
          className="pointer-events-none absolute whitespace-nowrap text-text-faint"
          style={{ left: l.x, top: l.y - 47 * k, fontSize: 11.5 * k }}
        >
          {l.group}
        </span>
      ))}
    </>
  )
}
