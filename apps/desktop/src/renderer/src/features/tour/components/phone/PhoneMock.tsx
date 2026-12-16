import { cn } from '@renderer/lib/cn'
import { PhoneAppScreen } from './PhoneAppScreen'

/**
 * The person's own phone, held up at the right of the phone page's tab (never over the
 * chat), with the app open on it once the code is scanned.
 */
export function PhoneMock({
  screen
}: {
  screen: 'off' | 'splash' | 'menu' | 'order' | 'placed'
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'tour-in absolute top-[36px] right-[18px] z-40 h-[400px] w-[190px] rounded-[34px] bg-black p-[7px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] ring-1 ring-white/10',
        screen !== 'off' && 'on',
        screen === 'off' && 'tour-gone'
      )}
      data-tour="phone-mock"
    >
      <div className="relative size-full overflow-hidden rounded-[29px]">
        <span className="absolute top-2 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rounded-full bg-black" />
        {screen !== 'off' && <PhoneAppScreen screen={screen} />}
      </div>
    </div>
  )
}
