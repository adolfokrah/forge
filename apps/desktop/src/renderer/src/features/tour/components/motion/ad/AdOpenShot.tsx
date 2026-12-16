import { easeOutExpo, phase } from '../../../lib/ease'
import { stradaPhoto } from '../../../lib/strada'
import { AdWords } from './AdWords'

/** The ad's first shot: a running photo pushed in slowly, with "STRADA 02" rising out of masks. */
export function AdOpenShot({
  local,
  assets
}: {
  local: number
  assets: string | null
}): React.JSX.Element {
  const push = 1.08 + easeOutExpo(phase(local, 0, 2.2)) * 0.16
  return (
    <div className="sd-ad-shot">
      <div
        className="sd-ad-photo"
        style={{
          backgroundImage: stradaPhoto(assets, 'run-bridge.jpg'),
          transform: `scale(${push}) translateX(${-local * 1.2}%)`
        }}
      />
      <div className="sd-ad-shade" />
      <AdWords lines={['STRADA', '02']} local={local} start={0.15} className="sd-ad-big sd-ad-bl" />
    </div>
  )
}
