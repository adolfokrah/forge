import { stradaPhoto, type StradaProduct } from '../../../content/app-mock'

/** One pair in Strada's grid: its photo with a tag and a heart, name, price and colours. */
export function StradaCard({
  product,
  open,
  bagButton = false,
  add,
  added = false
}: {
  product: StradaProduct
  /** Opens the product page (in the live preview). */
  open?: () => void
  /** Shows "Add to bag" on the photo; with `add` it works. */
  bagButton?: boolean
  add?: () => void
  added?: boolean
}): React.JSX.Element {
  return (
    <div className="sd-card" onClick={open} style={open ? { cursor: 'pointer' } : undefined}>
      <div className="sd-ph" style={{ backgroundImage: stradaPhoto(product.photo) }}>
        <span className="sd-tag">New arrival</span>
        <span className="sd-heart">♡</span>
        {bagButton && !add && <span className="sd-add">Add to bag</span>}
        {bagButton && add && (
          <button
            type="button"
            className={`sd-add ${added ? 'done' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              add()
            }}
          >
            {added ? 'Added ✓' : 'Add to bag'}
          </button>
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
