import { cn } from '@renderer/lib/cn'
import { IPhoneFrame } from '../iphone/IPhoneFrame'

/**
 * The person's own iPhone, held up at the right of the phone page's tab (never over the
 * chat), with the app open on it once the code is scanned.
 */
export function PhoneMock({
  shown,
  children
}: {
  /** The code is scanned: the phone is held up. */
  shown: boolean
  /** The app, laid out in points (402 wide). */
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'tour-in absolute top-[60px] right-[22px] z-40',
        shown && 'on',
        !shown && 'tour-gone'
      )}
      data-tour="phone-mock"
    >
      <IPhoneFrame>{shown && children}</IPhoneFrame>
    </div>
  )
}
