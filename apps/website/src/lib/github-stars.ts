/** 1234 → "1.2k" */
export const formatStars = (n: number): string =>
  n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 10_000 ? 1 : 0).replace(/\.0$/, '')}k`
