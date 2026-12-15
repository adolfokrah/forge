import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath, type GeoPath, type GeoProjection } from 'd3-geo'
import { shapes, toNumeric } from '../lib/geo'
import { cityRadius, mapHeight, shadePercent } from '../lib/world-map'
import { useWidth } from './useWidth'

/** What the map's tooltip shows, and where. */
export type MapHover = { x: number; y: number; name: string; visits: number }

/** The world map's size, projection, visitors per country, colours and the hovered place. */
export function useWorldMap(
  rows: { key: string; visits: number }[],
  cities: { visits: number }[]
): {
  ref: (el: HTMLDivElement | null) => void
  width: number
  height: number
  hover: MapHover | null
  setHover: (hover: MapHover | null) => void
  byNumeric: Map<string, number>
  max: number
  projection: GeoProjection
  path: GeoPath
  radius: (visits: number) => number
  shade: (v: number) => string
  hoverAt: (e: React.MouseEvent<SVGElement>, name: string, visits: number) => void
} {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<MapHover | null>(null)
  const height = mapHeight(width)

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

  // Countries with visitors take the brand colour; the rest stay neutral.
  const shade = (v: number): string =>
    `color-mix(in oklab, var(--brand) ${shadePercent(v, max)}%, var(--ink-3))`

  const hoverAt = (e: React.MouseEvent<SVGElement>, name: string, visits: number): void => {
    const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    setHover({ x: e.clientX - r.left, y: e.clientY - r.top, name, visits })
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
    radius: (visits) => cityRadius(visits, cityMax),
    shade,
    hoverAt
  }
}
