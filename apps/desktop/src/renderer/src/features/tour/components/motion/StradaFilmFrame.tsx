import { stradaShotAt, stradaWipeAt } from '../../lib/strada-film'
import { AdOpenShot } from './ad/AdOpenShot'
import { AdSplitShot } from './ad/AdSplitShot'
import { AdShoeShot } from './ad/AdShoeShot'
import { AdRunShot } from './ad/AdRunShot'
import { AdEndCard } from './ad/AdEndCard'
import { AdWipe } from './ad/AdWipe'

/**
 * One frame of the Strada 02 promo ad, `v` seconds in, `width` pixels wide (16:9): the shot
 * on screen, and the colour wipe over a cut. Drawn from `v` alone, so it records the same.
 */
export function StradaFilmFrame({
  v,
  width,
  assets
}: {
  v: number
  width: number
  assets: string | null
}): React.JSX.Element {
  const { shot, local } = stradaShotAt(v)
  const wipe = stradaWipeAt(v)
  return (
    <div className="sd-ad" style={{ width, height: (width * 9) / 16, fontSize: width / 22 }}>
      {shot.kind === 'open' && <AdOpenShot local={local} assets={assets} />}
      {shot.kind === 'split' && <AdSplitShot local={local} assets={assets} />}
      {shot.kind === 'shoe' && <AdShoeShot local={local} assets={assets} />}
      {shot.kind === 'run' && <AdRunShot local={local} assets={assets} />}
      {shot.kind === 'end' && <AdEndCard local={local} />}
      {wipe && <AdWipe progress={wipe.progress} colour={wipe.colour} />}
    </div>
  )
}
