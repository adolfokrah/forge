import { STRADA_PRODUCTS, stradaPhoto } from '../../lib/strada'

/** Strada's bag: the pairs in it, and the order summary with Checkout. */
export function StradaBagPage({ assets }: { assets: string | null }): React.JSX.Element {
  const lines = [STRADA_PRODUCTS[1], STRADA_PRODUCTS[0]]
  return (
    <section className="sd-page">
      <h1>Your bag</h1>
      <div className="sd-bagpage">
        <div>
          {lines.map((p) => (
            <div key={p.name} className="sd-bag-line">
              <i style={{ backgroundImage: stradaPhoto(assets, p.photo) }} />
              <span className="flex-1">
                <b>{p.name}</b>
                <small>EU 42 · 1 pair</small>
              </span>
              <b>{p.price}</b>
            </div>
          ))}
        </div>
        <div className="sd-bag-sum">
          <div>
            <span>Subtotal</span>
            <span>€328</span>
          </div>
          <div>
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div>
            <b>Total</b>
            <b>€328</b>
          </div>
          <span className="sd-btn">Checkout</span>
        </div>
      </div>
    </section>
  )
}
