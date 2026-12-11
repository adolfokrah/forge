import type { CSSProperties } from 'react'

/** The `--d` delay that .blur-in and [data-reveal] wait before animating. */
export const d = (ms: number): CSSProperties => ({ '--d': `${ms}ms` }) as CSSProperties
