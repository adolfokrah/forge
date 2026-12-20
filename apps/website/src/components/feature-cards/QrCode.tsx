/** Modules across; a version 2 code. */
const N = 25

/** True for the modules of the three corner squares, their white rings, and the small square at 18,18. */
function fixed(x: number, y: number): boolean | null {
  for (const [cx, cy] of [
    [0, 0],
    [N - 7, 0],
    [0, N - 7]
  ]) {
    const dx = x - cx
    const dy = y - cy
    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return false
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3))
      return ring !== 2
    }
  }
  const ax = Math.abs(x - 18)
  const ay = Math.abs(y - 18)
  if (ax <= 2 && ay <= 2) return Math.max(ax, ay) !== 1
  if (y === 6) return x % 2 === 0
  if (x === 6) return y % 2 === 0
  return null
}

/** The same pattern every time: the rest of the modules from a small seeded generator. */
function modules(): [number, number][] {
  let seed = 7
  const on: [number, number][] = []
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648
      const f = fixed(x, y)
      if (f ?? seed % 100 < 47) on.push([x, y])
    }
  return on
}

const ON = modules()

/** A QR code drawn as squares (a picture of one; it doesn't open anything). */
export function QrCode({ size }: { size: number }): React.JSX.Element {
  return (
    <svg
      viewBox={`0 0 ${N} ${N}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {ON.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="#000" />
      ))}
    </svg>
  )
}
