import { CheckCircle } from '@phosphor-icons/react'
import { MENU } from '../../lib/bakery'

/** The bakery’s mobile app on the phone’s screen: opening, the menu, an order, the order placed. */
export function PhoneAppScreen({
  screen
}: {
  screen: 'splash' | 'menu' | 'order' | 'placed'
}): React.JSX.Element {
  if (screen === 'splash')
    return (
      <div className="grid h-full place-items-center bg-[#c98a4b] text-[22px] font-semibold text-[#2b1709]">
        Crumb & Co.
      </div>
    )
  if (screen === 'placed')
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#fbf6ef] px-5 text-center text-[#2b1709]">
        <CheckCircle className="size-10 text-[#2f8a4c]" weight="fill" />
        <b className="text-[16px]">Order placed</b>
        <span className="text-[12px] text-[#6b5444]">Ready for pickup at 8:15</span>
      </div>
    )
  const item = MENU[0]
  return (
    <div className="flex h-full flex-col bg-[#fbf6ef] px-4 pt-8 pb-4 text-[#2b1709]">
      <b className="mb-3 text-[17px]">{screen === 'menu' ? 'Today’s bread' : 'Your order'}</b>
      {screen === 'menu' ? (
        <div className="flex flex-col gap-2">
          {MENU.slice(0, 4).map((m) => (
            <div
              key={m.name}
              className="flex justify-between rounded-[10px] bg-white px-3 py-2 text-[12px]"
            >
              <span>{m.name}</span>
              <span className="text-[#6b5444]">{m.price}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[10px] bg-white px-3 py-2.5 text-[12px]">
          <b className="block">{item.name}</b>
          <span className="text-[#6b5444]">1 loaf · {item.price} · pickup 8:15</span>
        </div>
      )}
      <span
        className="mt-auto rounded-full bg-[#2b1709] py-2.5 text-center text-[13px] font-medium text-[#fbf6ef]"
        data-tour={screen === 'menu' ? 'phone-order' : 'phone-place'}
      >
        {screen === 'menu' ? 'Order ahead' : 'Place order'}
      </span>
    </div>
  )
}
