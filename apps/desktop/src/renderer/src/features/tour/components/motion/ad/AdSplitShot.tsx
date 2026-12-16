import { easeOutExpo, phase } from '../../../lib/ease'
import { stradaPhoto } from '../../../lib/strada'
import { AdWords } from './AdWords'

/** A split screen: two photos revealed from opposite edges, "BUILT FOR / EVERYDAY MILES" over them. */
export function AdSplitShot({
  local,
  assets
}: {
  local: number
  assets: string | null
}): React.JSX.Element {
  const left = easeOutExpo(phase(local, 0, 0.7))
  const right = easeOutExpo(phase(local, 0.18, 0.7))
  return (
    <div className="sd-ad-shot sd-ad-split">
      <div className="sd-ad-half" style={{ clipPath: `inset(${(1 - left) * 100}% 0 0 0)` }}>
        <div
          className="sd-ad-photo"
          style={{
            backgroundImage: stradaPhoto(assets, 'pair-red.jpg'),
            transform: `scale(${1.15 - left * 0.08 + local * 0.02})`
          }}
        />
      </div>
      <div className="sd-ad-half" style={{ clipPath: `inset(0 0 ${(1 - right) * 100}% 0)` }}>
        <div
          className="sd-ad-photo"
          style={{
            backgroundImage: stradaPhoto(assets, 'pair-stripes.jpg'),
            transform: `scale(${1.15 - right * 0.08 + local * 0.02})`
          }}
        />
      </div>
      <div className="sd-ad-shade" />
      <AdWords
        lines={['BUILT FOR', 'EVERYDAY MILES']}
        local={local}
        start={0.45}
        className="sd-ad-mid sd-ad-center"
      />
    </div>
  )
}
