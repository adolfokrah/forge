// Feeds the cursor position to the feature grid so the cell under it lights up.
function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const cell = (e.target as HTMLElement).closest<HTMLElement>('.spotlight')
  if (!cell) return
  const r = cell.getBoundingClientRect()
  cell.style.setProperty('--mx', `${e.clientX - r.left}px`)
  cell.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** The feature grid's pointer handler, which moves its spotlight. */
export function useSpotlight(): { trackPointer: typeof trackPointer } {
  return { trackPointer }
}
