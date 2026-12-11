/** A chart number: whole up to 9,999, then compact ("12K"). */
export const fmt = (n: number): string =>
  new Intl.NumberFormat(undefined, { notation: n >= 10_000 ? 'compact' : 'standard' }).format(n)
