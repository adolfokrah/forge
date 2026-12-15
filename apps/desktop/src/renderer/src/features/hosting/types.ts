/** Where the "is this name free?" check is up to. */
export type Check = { state: 'idle' | 'checking' } | { state: 'ok' | 'bad'; reason: string | null }

/** A city with visitors on the map, and where it is. */
export interface MapCity {
  key: string
  visits: number
  country: string
  lat: number
  lon: number
}
