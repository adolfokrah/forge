import type { FrameRect } from '@shared/ipc-types'

/** Where an element sits in the window, in the shape main expects. */
export function rectOf(el: HTMLElement): FrameRect {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}
