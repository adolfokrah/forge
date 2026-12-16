import type { BrandId } from './brands'
import { TOUR_STEPS, type TourStepId } from './steps'

/** What a recording asks for: the clip, whose site it builds, and where that brand's files are. */
export interface RecordRoute {
  clip: TourStepId
  brand: BrandId
  /** A folder on this computer (a file: address ending in /), or null. */
  assets: string | null
}

/**
 * The recording an address asks for (`#record-tour/chat?brand=strada&assets=file:///…/`),
 * or null for the app itself.
 */
export function recordRoute(hash: string): RecordRoute | null {
  const m = /^#record-tour\/([a-z]+)(?:\?(.*))?$/.exec(hash)
  const id = m?.[1]
  if (!TOUR_STEPS.some((s) => s.id === id)) return null
  const params = new URLSearchParams(m?.[2] ?? '')
  const assets = params.get('assets')
  return {
    clip: id as TourStepId,
    brand: params.get('brand') === 'strada' ? 'strada' : 'bakery',
    // Only a folder on this computer: photos and fonts for the recording, nothing from the web.
    assets: assets && /^file:\/\/\/[^"()\\]+\/$/.test(assets) ? assets : null
  }
}
