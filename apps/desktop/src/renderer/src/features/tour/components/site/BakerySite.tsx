import { cn } from '@renderer/lib/cn'
import type { BakeryState } from '../../lib/bakery'
import { BakeryNav } from './BakeryNav'
import { BakeryHero } from './BakeryHero'
import { BakeryPerks } from './BakeryPerks'
import { BakeryMenu } from './BakeryMenu'
import { BakeryHours } from './BakeryHours'
import { BakeryOrder } from './BakeryOrder'

/** The demo bakery site the AI builds, part by part. */
export function BakerySite({ s }: { s: BakeryState }): React.JSX.Element {
  return (
    <div className="bk-site">
      <div className={cn('tour-in', s.nav && 'on')}>
        <BakeryNav rounded={s.rounded} />
      </div>
      <div className={cn('tour-in', s.hero && 'on')}>
        <BakeryHero
          variant={s.heroVariant ?? 'editorial'}
          rounded={s.rounded}
          headline={s.headline}
          anchor="hero-pick"
          pick={s.pick}
        />
      </div>
      <div className={cn('tour-in', s.perks && 'on')}>
        <BakeryPerks />
      </div>
      <div className={cn('tour-in', s.menu && 'on')}>
        <BakeryMenu />
      </div>
      <div className={cn('bk-hours-wrap', s.hours && 'on')}>
        <BakeryHours />
      </div>
      <div className={cn('tour-in', s.order && 'on')}>
        <BakeryOrder rounded={s.rounded} ordered={s.ordered} />
      </div>
      <footer className="bk-foot">Crumb &amp; Co. · 12 Linden Street · hello@crumbandco.com</footer>
    </div>
  )
}
