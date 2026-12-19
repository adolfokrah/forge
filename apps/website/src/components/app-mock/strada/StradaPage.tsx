import type { StradaPageId } from '../../../content/app-mock'
import { StradaBag } from './StradaBag'
import { StradaHome } from './StradaHome'
import { StradaNav } from './StradaNav'
import { StradaProduct } from './StradaProduct'
import { StradaShop } from './StradaShop'

/**
 * One page of Strada, the sneaker shop: header, the page, footer. With `go` and `add` it
 * works (the live preview); without, it's a still drawing (a frame on the board).
 */
export function StradaPage({
  page,
  bag = 2,
  added = false,
  go,
  add
}: {
  page: StradaPageId
  bag?: number
  /** The first pair on the home page was just added. */
  added?: boolean
  go?: (page: StradaPageId) => void
  add?: () => void
}): React.JSX.Element {
  return (
    <div className="sd">
      <StradaNav bag={bag} go={go} />
      {page === 'home' && <StradaHome go={go} add={add} added={added} />}
      {page === 'shop' && <StradaShop go={go} />}
      {page === 'product' && <StradaProduct add={add} />}
      {page === 'bag' && <StradaBag count={bag} />}
      <footer className="sd-foot">
        <span>Strada · Running and lifestyle footwear</span>
        <span>Shipping · Returns · Contact</span>
      </footer>
    </div>
  )
}
