import { cn } from '@renderer/lib/cn'
import { stradaPhoto, type StradaProduct } from '../../lib/strada'

/** One pair in Strada's grid: its photo with a tag and a heart, name, price and colours. */
export function StradaCard({
  product,
  assets,
  bagButton = false,
  added = false
}: {
  product: StradaProduct
  assets: string | null
  /** This card shows "Add to bag" (the one tried in the clip). */
  bagButton?: boolean
  added?: boolean
}): React.JSX.Element {
  return (
    <div className="sd-card">
      <div className="sd-ph" style={{ backgroundImage: stradaPhoto(assets, product.photo) }}>
        <span className="sd-tag">New arrival</span>
        <span className="sd-heart">♡</span>
        {bagButton && (
          <span className={cn('sd-add', added && 'done')} data-tour="order-btn">
            {added ? 'Added ✓' : 'Add to bag'}
          </span>
        )}
      </div>
      <div className="sd-card-row">
        <b>{product.name}</b>
        <i>{product.price}</i>
      </div>
      <span>{product.sub}</span>
    </div>
  )
}
