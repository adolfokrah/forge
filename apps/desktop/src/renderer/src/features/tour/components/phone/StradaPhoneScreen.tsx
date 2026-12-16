import { CaretLeft } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { STRADA_PRODUCTS, stradaPhoto } from '../../lib/strada'

/**
 * The Strada app on the phone, in iOS points, built from the board's pages: the shop's
 * list, then a pair with its sizes and Add to bag, then that pair in the bag.
 */
export function StradaPhoneScreen({
  assets,
  screen
}: {
  assets: string | null
  screen: 'shop' | 'product' | 'added'
}): React.JSX.Element {
  const pair = STRADA_PRODUCTS[1]
  const added = screen === 'added'
  if (screen === 'shop')
    return (
      <div className="sd-ios">
        <div className="sd-ios-nav">
          <span />
          <span className="sd-ios-bag">Bag 0</span>
        </div>
        <div className="sd-ios-title">Shop</div>
        {STRADA_PRODUCTS.map((p, i) => (
          <div
            key={p.name}
            className="sd-ios-row"
            data-tour={i === 1 ? 'phone-product' : undefined}
          >
            <i style={{ backgroundImage: stradaPhoto(assets, p.photo) }} />
            <span className="min-w-0 flex-1">
              <b>{p.name}</b>
              <small>
                {p.sub} · {p.price}
              </small>
            </span>
          </div>
        ))}
      </div>
    )
  return (
    <div className="sd-ios">
      <div className="sd-ios-nav">
        <span className="flex items-center gap-1">
          <CaretLeft className="size-[20px]" weight="bold" /> Shop
        </span>
        <span className="sd-ios-bag">Bag {added ? 1 : 0}</span>
      </div>
      <div className="sd-ios-photo" style={{ backgroundImage: stradaPhoto(assets, pair.photo) }} />
      <div className="sd-ios-name">{pair.name}</div>
      <div className="sd-ios-price">{pair.price} · Free delivery</div>
      <div className="sd-ios-sizes">
        {['40', '41', '42', '43'].map((s) => (
          <i key={s} className={s === '42' ? 'on' : undefined}>
            EU {s}
          </i>
        ))}
      </div>
      <span className={cn('sd-ios-add', added && 'done')} data-tour="phone-add">
        {added ? 'Added to bag ✓' : 'Add to bag'}
      </span>
    </div>
  )
}
