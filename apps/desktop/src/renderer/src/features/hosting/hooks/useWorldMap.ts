import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath, type GeoPath, type GeoProjection } from 'd3-geo'
import { shapes, toNumeric } from '../lib/geo'
import { useWidth } from './useWidth'

/** What the map's tooltip shows, and where. */
export type MapHover = { x: number; y: number; name: string; visits: number }

/** The world map's size, projection, visitors per country, colours and the hovered place. */
export function useWorldMap(
  rows: { key: string; visits: number }[],
  cities: { visits: number }[]
): {
  ref: React.RefObject<HTMLDivElement | null>
  width: number
  height: number
  hover: MapHover | null
  setHover: (hover: MapHover | null) => void
  byNumeric: Map<string, number>
  max: number
  projection: GeoProjection
  path: GeoPath
  cityMax: number
  shade: (v: number) => string
  hoverAt: (e: React.MouseEvent<SVGElement>, name: string, visits: number) => void
} {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<MapHover | null>(null)
  const height = Math.max(180, Math.round(width * 0.48))

  const byNumeric = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of rows) {
      const num = toNumeric(r.key)
      if (num) m.set(num, (m.get(num) ?? 0) + r.visits)
    }
    return m
  }, [rows])
  const max = Math.max(1, ...byNumeric.values())

  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitSize([width, height], { type: 'FeatureCollection', features: shapes }),
    [width, height]
  )
  const path = useMemo(() => geoPath(projection), [projection])
  const cityMax = Math.max(1, ...cities.map((c) => c.visits))

  // 15% to 100% of the brand colour; countries without visits stay neutral.
  const shade = (v: number): string =>
    `color-mix(in oklab, var(--map-high) ${Math.round(15 + 85 * Math.sqrt(v / max))}%, var(--map-low))`

  const hoverAt = (e: React.MouseEvent<SVGElement>, name: string, visits: number): void => {
    const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    setHover({
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      name,
      visits
    })
  }

  return {
    ref,
    width,
    height,
    hover,
    setHover,
    byNumeric,
    max,
    projection,
    path,
    cityMax,
    shade,
    hoverAt
  }
}
