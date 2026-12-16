import { easeOutExpo, phase } from '../../../lib/ease'
import { stradaPhoto } from '../../../lib/strada'
import { AdSticker } from './AdSticker'

/** The shoe: it slides and turns in over a big ghosted "02", its shadow landing under it, then its price pops. */
export function AdShoeShot({
  local,
  assets
}: {
  local: number
  assets: string | null
}): React.JSX.Element {
  const e = easeOutExpo(phase(local, 0.05, 0.9))
  const ghost = easeOutExpo(phase(local, 0, 1.2))
  return (
    <div className="sd-ad-shot sd-ad-studio">
      <div
        className="sd-ad-ghost"
        style={{ transform: `scale(${1.25 - ghost * 0.25})`, opacity: ghost * 0.14 }}
      >
        02
      </div>
      <div
        className="sd-ad-shadow"
        style={{ transform: `translateX(-50%) scaleX(${0.4 + e * 0.6})`, opacity: e }}
      />
      <div
        className="sd-ad-shoe"
        style={{
          backgroundImage: stradaPhoto(assets, 'sneaker-flex.png'),
          transform: `translateX(${(1 - e) * 70}%) rotate(${-24 + e * 16 - local * 1.5}deg)`
        }}
      />
      <AdSticker local={local} at={1} className="sd-ad-price">
        <small>Strada 02</small>
        €179
      </AdSticker>
    </div>
  )
}
