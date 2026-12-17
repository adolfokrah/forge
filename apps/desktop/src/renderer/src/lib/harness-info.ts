import type { HarnessInfo } from '@shared/models'

/** One AI helper's info by id, or null when it isn't known (yet). */
export function harnessById(harnesses: HarnessInfo[], id: string): HarnessInfo | null {
  return harnesses.find((h) => h.id === id) ?? null
}

/** An SVG tile as an image source. */
export function tileUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
