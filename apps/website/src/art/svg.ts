// Drawn pictures (instead of photos) are SVG documents written as strings, so they can go
// anywhere a photo went: an <img src>, or a CSS background.

/** A fine film grain laid over a picture, so flat colour reads as printed, not as a vector. */
const GRAIN = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .07 0"/></filter>`

/** A whole picture `w` by `h` (its own units). It fills whatever box it's put in, cropping like a photo. */
export function picture(w: number, h: number, body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${GRAIN}${defs}</defs>${body}<rect width="${w}" height="${h}" filter="url(#grain)"/></svg>`
}

/** A vertical gradient, for skies, walls and floors. `stops` run top to bottom. */
export const vgrad = (id: string, ...stops: string[]): string =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map((c, i) => `<stop offset="${i / Math.max(1, stops.length - 1)}" stop-color="${c}"/>`)
    .join('')}</linearGradient>`

/** A soft round glow, for a sun or a lamp. */
export const glow = (id: string, color: string): string =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

/** The picture as an address an <img> or a CSS url() can load. */
export const dataUri = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
