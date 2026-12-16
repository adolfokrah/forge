import { qrCells } from './qr-pattern'

/** The QR-code-looking picture as an SVG data URL, the way Forge's phone page takes its code. */
export function qrDataUrl(seed: number): string {
  const cells = qrCells(seed)
  const rects = cells
    .flatMap((row, r) =>
      row.map((dark, c) => (dark ? `<rect x="${c}" y="${r}" width="1" height="1"/>` : ''))
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells.length} ${cells.length}" shape-rendering="crispEdges">${rects}</svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}
