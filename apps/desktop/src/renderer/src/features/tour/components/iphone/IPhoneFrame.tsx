import { IPHONE_BEZEL, IPHONE_FRAME, IPHONE_POINTS, iphoneSize } from '../../lib/iphone'
import { IPhoneButtons } from './IPhoneButtons'
import { IPhoneStatusBar } from './IPhoneStatusBar'

/**
 * A modern iPhone drawn in CSS: a titanium frame with soft edge highlights, a thin black
 * bezel, rounded screen corners, the Dynamic Island, side buttons and a soft shadow. Its
 * screen is laid out in points (402 wide), with the status bar and the home indicator.
 */
export function IPhoneFrame({
  width,
  dark = false,
  children
}: {
  /** The device's width on screen (pixels). */
  width?: number
  /** A dark app: white status bar and home indicator. */
  dark?: boolean
  /** The app, laid out in points below the status bar. */
  children: React.ReactNode
}): React.JSX.Element {
  const { device, screen } = iphoneSize(width)
  return (
    <div
      className="relative"
      style={{
        width: device.width,
        height: device.height,
        borderRadius: device.radius,
        padding: IPHONE_FRAME,
        background:
          'linear-gradient(145deg,#d5d5d9 0%,#8d8d92 18%,#55555a 46%,#9a9a9f 74%,#e0e0e4 100%)',
        boxShadow:
          '0 30px 60px -18px rgb(0 0 0 / .75), 0 12px 24px -10px rgb(0 0 0 / .5), inset 0 0 0 0.5px rgb(255 255 255 / .55)'
      }}
    >
      <IPhoneButtons height={device.height} />
      <div
        className="h-full w-full bg-black"
        style={{ borderRadius: device.radius - IPHONE_FRAME, padding: IPHONE_BEZEL }}
      >
        <div
          className="relative overflow-hidden"
          style={{ width: screen.width, height: screen.height, borderRadius: screen.radius }}
        >
          <div
            className="absolute top-0 left-0 flex origin-top-left flex-col"
            style={{
              width: IPHONE_POINTS.width,
              height: IPHONE_POINTS.height,
              transform: `scale(${screen.scale})`,
              background: dark ? '#000' : '#fff'
            }}
          >
            <IPhoneStatusBar dark={dark} />
            <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
            <div className="h-[34px] shrink-0" />
            <span
              className="absolute bottom-[8px] left-1/2 h-[5px] w-[140px] -translate-x-1/2 rounded-full"
              style={{ background: dark ? '#fff' : '#000' }}
            />
            <span className="absolute top-[11px] left-1/2 h-[37px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
          </div>
        </div>
      </div>
    </div>
  )
}
