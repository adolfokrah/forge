import { STRADA_BUILT } from '../../lib/strada'
import { StradaNav } from './StradaNav'
import { StradaSite } from './StradaSite'
import { StradaShopPage } from './StradaShopPage'
import { StradaProductPage } from './StradaProductPage'
import { StradaBagPage } from './StradaBagPage'
import { StradaFooter } from './StradaFooter'

/** One of Strada's pages as a frame on the Design board: the home page, or the header and a page. */
export function StradaFrameBody({
  page,
  assets
}: {
  page: 'home' | 'shop' | 'product' | 'bag'
  assets: string | null
}): React.JSX.Element {
  if (page === 'home') return <StradaSite s={STRADA_BUILT} assets={assets} />
  return (
    <div className="sd">
      <StradaNav bag={2} />
      {page === 'shop' ? (
        <StradaShopPage assets={assets} />
      ) : page === 'product' ? (
        <StradaProductPage assets={assets} />
      ) : (
        <StradaBagPage assets={assets} />
      )}
      <StradaFooter />
    </div>
  )
}
