import { BUILT } from '../../lib/bakery'
import type { BrandId } from '../../lib/brands'
import { chatSiteAt } from '../../lib/chat-scene'
import { STRADA_BUILT, stradaSiteAt } from '../../lib/strada'
import { BakerySite } from './BakerySite'
import { StradaSite } from './StradaSite'

/** The brand's site in the websites clip at `t`, or (`built`) as finished, for its page card. */
export function BrandSite({
  brand,
  assets,
  t,
  built = false
}: {
  brand: BrandId
  assets: string | null
  t: number
  built?: boolean
}): React.JSX.Element {
  if (brand === 'strada')
    return <StradaSite s={built ? STRADA_BUILT : stradaSiteAt(t)} assets={assets} />
  return <BakerySite s={built ? BUILT : chatSiteAt(t)} />
}
