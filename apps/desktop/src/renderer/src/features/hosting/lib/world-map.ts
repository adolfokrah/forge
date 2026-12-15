// The world map's scales, kept free of React so they're tested on their own.

/**
 * How strong a country's colour is (15–100% of the brand colour) for its visitors:
 * square-root scale, so a few big countries don't wash out the rest.
 */
export function shadePercent(visits: number, max: number): number {
  return Math.round(15 + 85 * Math.sqrt(visits / Math.max(1, max)))
}

/** A city dot's radius (3–14px) for its visitors, against the busiest city. */
export function cityRadius(visits: number, max: number): number {
  return 3 + 11 * Math.sqrt(visits / Math.max(1, max))
}

/** The map's height for its width: the world is about twice as wide as it is tall. */
export function mapHeight(width: number): number {
  return Math.max(180, Math.round(width * 0.48))
}
