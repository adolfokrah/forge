import { STRADA_PRODUCTS, stradaPhoto } from '../../../content/app-mock'

/** Strada's bag: the pairs in it (`count` of them), and the order summary with Checkout. */
export function StradaBag({ count = 2 }: { count?: number }): React.JSX.Element {
  const lines = Array.from({ length: count }, (_, i) => STRADA_PRODUCTS[[1, 0, 2, 3][i % 4]])
  const total = lines.reduce((sum, p) => sum + Number(p.price.slice(1)), 0)
  return (
    <section className="sd-page">
      <h1>Your bag</h1>
      <div className="sd-bagpage">
        <div>
          {lines.length === 0 && <p>Your bag is empty.</p>}
          {lines.map((p, i) => (
            <div key={i} className="sd-bag-line">
              <i style={{ backgroundImage: stradaPhoto(p.photo) }} />
              <span style={{ flex: 1 }}>
                <b>{p.name}</b>
                <small>EU 42 · 1 pair</small>
              </span>
              <b>{p.price}</b>
            </div>
          ))}
        </div>
        <div className="sd-bag-sum">
          <div><span>Subtotal</span><span>€{total}</span></div>
          <div><span>Delivery</span><span>Free</span></div>
          <div><b>Total</b><b>€{total}</b></div>
          <span className="sd-btn">Checkout</span>
        </div>
      </div>
    </section>
  )
}
