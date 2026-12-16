// The Strada 02 promo ad the hero video makes in Motion: 15 seconds of fast cuts. A photo
// pushed in under big type, a split screen, the shoe sliding in with its price, a run at
// sunset, then the end card with the offer. Colour-block wipes cover the cuts.

/** The kinds of shot the ad cuts between. */
export type StradaShotKind = 'open' | 'split' | 'shoe' | 'run' | 'end'

/** A shot: when it starts (seconds into the ad), what it is, and its name on the timeline. */
export interface StradaShot {
  at: number
  kind: StradaShotKind
  label: string
}

export const STRADA_FILM: StradaShot[] = [
  { at: 0, kind: 'open', label: 'Strada 02' },
  { at: 2.05, kind: 'split', label: 'Built for everyday miles' },
  { at: 4.65, kind: 'shoe', label: 'The shoe' },
  { at: 7.35, kind: 'run', label: 'Out now' },
  { at: 9.55, kind: 'end', label: 'End card' }
]

/** The ad's length (seconds). */
export const STRADA_FILM_LENGTH = 15

/** How long a wipe takes; it's centred on the cut. */
export const WIPE_SECONDS = 0.4

/** The wipes' colours, one per cut: Strada's acid yellow, then ink, in turn. */
const WIPE_COLOURS = ['#f2f58c', '#0d0d0d', '#f2f58c', '#0d0d0d']

/** The shot showing `v` seconds in, and how long it's been on screen. */
export function stradaShotAt(v: number): { index: number; shot: StradaShot; local: number } {
  let index = 0
  STRADA_FILM.forEach((s, i) => {
    if (v >= s.at) index = i
  })
  const shot = STRADA_FILM[index]
  return { index, shot, local: v - shot.at }
}

/** The colour-block wipe over a cut at `v`: how far across (0 to 1) and its colour, or null. */
export function stradaWipeAt(v: number): { progress: number; colour: string } | null {
  for (let i = 1; i < STRADA_FILM.length; i++) {
    const start = STRADA_FILM[i].at - WIPE_SECONDS / 2
    if (v >= start && v < start + WIPE_SECONDS)
      return { progress: (v - start) / WIPE_SECONDS, colour: WIPE_COLOURS[i - 1] }
  }
  return null
}

/** A moment of the ad for its card in the chat: the split screen with its type in. */
export const STRADA_THUMB_AT = 3.4
