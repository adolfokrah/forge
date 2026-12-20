// Small drawing helpers the showcase pictures share.

/** A mountain ridge across the width: a soft wavy top at about `y`, filled down to the bottom. */
export function ridge(w: number, h: number, y: number, amp: number, seed: number, fill: string): string {
  const pts: string[] = []
  for (let x = 0; x <= w; x += w / 60) {
    const t = x / w
    const v =
      Math.sin(t * 6.3 + seed) * 0.5 +
      Math.sin(t * 13.7 + seed * 2.1) * 0.3 +
      Math.abs(Math.sin(t * 3.1 + seed * 0.7)) * 0.6
    pts.push(`${x.toFixed(1)} ${(y - v * amp).toFixed(1)}`)
  }
  return `<path d="M0 ${h} L${pts.join(' L')} L${w} ${h} Z" fill="${fill}"/>`
}

/** `n` copies of a piece, each given its index. */
export const repeat = (n: number, piece: (i: number) => string): string =>
  Array.from({ length: n }, (_, i) => piece(i)).join('')

/** A repeatable random number from 0 to 1 for `i` (the same picture every time). */
export const rand = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
