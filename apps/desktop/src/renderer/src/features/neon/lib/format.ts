/** A file size in bytes as B, whole KB, or MB to one place ("412 KB", "1.2 MB"). */
export const size = (n: number): string =>
  n < 1024
    ? `${n} B`
    : n < 1024 ** 2
      ? `${Math.round(n / 1024)} KB`
      : `${(n / 1024 ** 2).toFixed(1)} MB`

/** "312 people" (a + when the list stops at 500, the most it asks for). */
export const peopleCount = (n: number): string =>
  `${n}${n === 500 ? '+' : ''} ${n === 1 ? 'person' : 'people'}`
