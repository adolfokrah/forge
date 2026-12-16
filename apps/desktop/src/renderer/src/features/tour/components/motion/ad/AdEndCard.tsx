import { easeOutExpo, phase } from '../../../lib/ease'
import { AdSticker } from './AdSticker'
import { AdWords } from './AdWords'

/** The end card: the Strada name, "Out now — strada.run", and the week's offer sticker. It holds. */
export function AdEndCard({ local }: { local: number }): React.JSX.Element {
  const logo = easeOutExpo(phase(local, 0.05, 0.6))
  return (
    <div className="sd-ad-shot sd-ad-end">
      <div
        className="sd-ad-logo"
        style={{ opacity: logo, transform: `translateY(${(1 - logo) * 30}%)` }}
      >
        Strada
      </div>
      <AdWords lines={['OUT NOW — STRADA.RUN']} local={local} start={0.3} className="sd-ad-mid" />
      <AdSticker local={local} at={0.7} tilt={-5} className="sd-ad-offer">
        −25% THIS WEEK
      </AdSticker>
    </div>
  )
}
