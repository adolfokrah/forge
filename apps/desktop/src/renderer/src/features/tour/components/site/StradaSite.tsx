import { cn } from '@renderer/lib/cn'
import type { StradaState } from '../../lib/strada'
import { StradaFonts } from './StradaFonts'
import { StradaNav } from './StradaNav'
import { StradaHero } from './StradaHero'
import { StradaGrid } from './StradaGrid'
import { StradaFooter } from './StradaFooter'

/**
 * Strada, the running and sneaker shop the website's hero video builds, part by part. Its
 * photos and fonts come from `assets` (the recording's folder), never from Forge itself.
 */
export function StradaSite({
  s,
  assets
}: {
  s: StradaState
  assets: string | null
}): React.JSX.Element {
  return (
    <div className={cn('sd', s.rounded && 'sd-round')}>
      <StradaFonts assets={assets} />
      <div className={cn('tour-in', s.nav && 'on')}>
        <StradaNav bag={s.added ? 3 : 2} />
      </div>
      <div className={cn('tour-in', s.hero && 'on')}>
        <StradaHero assets={assets} promo={s.promo} />
      </div>
      {s.returns && <div className="sd-returns tour-in on">Free returns within 30 days</div>}
      <div className={cn('tour-in', s.grid && 'on')}>
        <StradaGrid assets={assets} added={s.added} />
      </div>
      <StradaFooter shown={s.footer} />
    </div>
  )
}
