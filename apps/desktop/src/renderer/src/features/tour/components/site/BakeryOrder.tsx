import { cn } from '@renderer/lib/cn'

/** The pickup order form; after `ordered`, its thank-you. */
export function BakeryOrder({
  rounded,
  ordered
}: {
  rounded: boolean
  ordered: boolean
}): React.JSX.Element {
  return (
    <section className="bk-order">
      <div className="bk-head">
        <span className="bk-eyebrow">Skip the line</span>
        <h2>Order for pickup</h2>
      </div>
      <div className="bk-form">
        <label>
          Name<span className="bk-field">Maya Lindqvist</span>
        </label>
        <label>
          Bake<span className="bk-field">Berry frangipane tart × 2</span>
        </label>
        <label>
          Pickup<span className="bk-field">Saturday, 8:00</span>
        </label>
        <span className={cn('bk-btn', rounded && 'round', ordered && 'done')} data-tour="order-btn">
          {ordered ? 'Order placed ✓' : 'Place order'}
        </span>
      </div>
      <p className={cn('bk-thanks', ordered && 'on')}>
        Thanks, Maya. Your tarts will be ready Saturday at 8:00.
      </p>
    </section>
  )
}
