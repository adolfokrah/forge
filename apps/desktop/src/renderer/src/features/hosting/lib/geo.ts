import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import countries from 'i18n-iso-countries'
import en from 'i18n-iso-countries/langs/en.json'
import world from 'world-atlas/countries-110m.json'

countries.registerLocale(en)

/** A country's outline on the map. */
export type Shape = Feature<Geometry, { name: string }>

// Country outlines (Natural Earth via world-atlas, public domain), without Antarctica.
const topo = world as unknown as { objects: { countries: unknown } }
export const shapes: Shape[] = (
  feature as unknown as (t: unknown, o: unknown) => FeatureCollection<Geometry, { name: string }>
)(topo, topo.objects.countries).features.filter((f) => f.id !== '010')

/** A country's official English name from its two-letter code, else the code. */
export const countryName = (alpha2: string): string =>
  countries.getName(alpha2, 'en', { select: 'official' }) ?? alpha2

/** A country's numeric code (how the map's outlines are keyed) from its two-letter code. */
export const toNumeric = (alpha2: string): string | undefined => countries.alpha2ToNumeric(alpha2)
