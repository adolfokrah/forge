import { HERO, HERO_SCROLL, heroPhoneAt, type HeroTab } from '../../lib/hero-scene'
import { PHONE } from '../../lib/phone-scene'
import { PHONE_TITLE } from '../../lib/demo-tabs'
import { STRADA_BUILT } from '../../lib/strada'
import { valueAt } from '../../lib/timeline'
import { PreviewPane } from '../app/PreviewPane'
import { PhonePage } from '../phone/PhonePage'
import { PhoneMock } from '../phone/PhoneMock'
import { StradaPhoneScreen } from '../phone/StradaPhoneScreen'
import { StradaSite } from '../site/StradaSite'
import { HeroBoard } from './HeroBoard'
import { HeroMotionPane } from './HeroMotionPane'

/** What the pane's open tab shows in the hero video at `t`: the board, the shop, the phone page or Motion. */
export function HeroPane({
  t,
  tab,
  assets
}: {
  t: number
  tab: HeroTab
  assets: string | null
}): React.JSX.Element {
  if (tab === 'artifacts') return <HeroBoard t={t} assets={assets} />
  if (tab === 'motion') return <HeroMotionPane t={t} assets={assets} />
  if (tab === 'phone')
    return (
      <PreviewPane
        url={PHONE.pageUrl}
        title={PHONE_TITLE}
        site={false}
        scroll={0}
        anchor="phone-page"
        overlay={
          <PhoneMock shown={t >= HERO.mobile.scanned}>
            <StradaPhoneScreen assets={assets} screen={heroPhoneAt(t)} />
          </PhoneMock>
        }
      >
        <PhonePage roomForPhone={t >= HERO.mobile.scanned} />
      </PreviewPane>
    )
  return (
    <PreviewPane url="http://localhost:5173/" title="Strada" scroll={valueAt(HERO_SCROLL, t)[0]}>
      <StradaSite s={STRADA_BUILT} assets={assets} />
    </PreviewPane>
  )
}
