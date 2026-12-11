import { useMemo, useState } from 'react'
import { niceStep, type Series } from '../lib/time-series'
import { useWidth } from './useWidth'

/** A time series chart's size, scales, gridlines, paths and the day under the pointer. */
export function useTimeSeries(
  labels: string[],
  series: Series[],
  height: number
): {
  ref: React.RefObject<HTMLDivElement | null>
  width: number
  hover: number | null
  setHover: (hover: number | null) => void
  m: { top: number; right: number; bottom: number; left: number }
  w: number
  h: number
  n: number
  x: (i: number) => number
  y: (v: number) => number
  ticks: number[]
  every: number
  paths: { line: string; area: string }[]
  trackHover: (e: React.MouseEvent<SVGSVGElement>) => void
} {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const m = { top: 10, right: 12, bottom: 24, left: 40 }
  const w = Math.max(0, width - m.left - m.right)
  const h = height - m.top - m.bottom
  const n = labels.length
  const step = niceStep(Math.max(1, ...series.flatMap((s) => s.values)))
  const max = step * 4
  const x = (i: number): number => (n <= 1 ? w / 2 : (i / (n - 1)) * w)
  const y = (v: number): number => h - (v / max) * h
  const ticks = [0, 1, 2, 3, 4].map((t) => t * step)
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 70))))

  const paths = useMemo(
    () =>
      series.map((s) => {
        const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`)
        return {
          line: `M${pts.join('L')}`,
          area: `M${x(0)},${h}L${pts.join('L')}L${x(n - 1)},${h}Z`
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, w, h, max, n]
  )

  const trackHover = (e: React.MouseEvent<SVGSVGElement>): void => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left - m.left
    setHover(Math.max(0, Math.min(n - 1, Math.round((px / Math.max(1, w)) * (n - 1)))))
  }

  return { ref, width, hover, setHover, m, w, h, n, x, y, ticks, every, paths, trackHover }
}
