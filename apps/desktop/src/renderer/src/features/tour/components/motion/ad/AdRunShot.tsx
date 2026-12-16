import { easeOutExpo, phase } from '../../../lib/ease'
import { stradaPhoto } from '../../../lib/strada'

/** A runner at sunset, pushed in fast, with "OUT NOW" scaling down into place. */
export function AdRunShot({
  local,
  assets
}: {
  local: number
  assets: string | null
}): React.JSX.Element {
  const e = easeOutExpo(phase(local, 0.1, 0.8))
  return (
    <div className="sd-ad-shot">
      <div
        className="sd-ad-photo"
        style={{
          backgroundImage: stradaPhoto(assets, 'run-sunset.jpg'),
          transform: `scale(${1.02 + easeOutExpo(phase(local, 0, 2.2)) * 0.2})`
        }}
      />
      <div className="sd-ad-shade" />
      <div className="sd-ad-kinetic" style={{ transform: `scale(${1.6 - e * 0.6})`, opacity: e }}>
        OUT NOW
      </div>
    </div>
  )
}
