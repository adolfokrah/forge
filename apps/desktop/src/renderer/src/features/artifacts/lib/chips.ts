import type { Chip } from '../types'

/** A component as a chip in the chat box, for the frame it's meant for. */
export const componentChip = (c: { name: string; title: string }, frame: string): Chip => ({
  selector: `c-${c.name}`,
  tag: 'component',
  text: c.title,
  html: `<c-${c.name}>`,
  image: new Uint8Array(),
  frame
})
