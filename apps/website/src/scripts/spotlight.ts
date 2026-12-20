/** Feeds the cursor position to each .spotlight-grid so the cell under it lights up. */
export function startSpotlight(): void {
  for (const grid of document.querySelectorAll<HTMLElement>('.spotlight-grid'))
    grid.addEventListener('pointermove', (e) => {
      const cell = (e.target as HTMLElement).closest<HTMLElement>('.spotlight')
      if (!cell) return
      const r = cell.getBoundingClientRect()
      cell.style.setProperty('--mx', `${e.clientX - r.left}px`)
      cell.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
}
