import { HERO, heroTabAt, heroTabsAt } from '../../lib/hero-scene'
import { typedAt } from '../../lib/timeline'
import { HomeScreen } from '../clips/HomeScreen'
import { AppWindow } from '../app/AppWindow'
import { ProjectLayout } from '../app/ProjectLayout'
import { StradaFonts } from '../site/StradaFonts'
import { HeroChat } from './HeroChat'
import { HeroPane } from './HeroPane'

/**
 * The website's hero video: from Home, one Strada project and one chat. Design sketches the whole
 * site as pages; they're built as the website, then as a mobile app; then a promo ad.
 */
export function HeroClip({ t, assets }: { t: number; assets: string | null }): React.JSX.Element {
  const { design: d0 } = HERO
  // It starts on Home: the first ask is typed there, with Design chosen above the box.
  if (t < d0.sent + 0.3)
    return (
      <AppWindow project={null}>
        <HomeScreen
          text={typedAt(d0.prompt, d0.typing[0], d0.typing[1], t)}
          focused={t >= d0.typing[0] - 0.3}
          kind="design"
        />
      </AppWindow>
    )
  const tabs = heroTabsAt(t)
  const tab = heroTabAt(t) ?? 'artifacts'
  const { design: d, website: w, mobile: m, video: v } = HERO
  const working =
    (t >= d.sent && t < d.done) ||
    (t >= w.started && t < w.done) ||
    (t >= m.started && t < m.done) ||
    (t >= v.sent && t < v.done)
  return (
    <AppWindow project="Strada" chat={d.prompt} working={working}>
      <StradaFonts assets={assets} />
      <ProjectLayout
        chat={<HeroChat t={t} assets={assets} wide={tabs.length === 0} />}
        paneOpen={tabs.length > 0}
        tab={tab}
        tabs={tabs}
        siteTitle="Strada"
      >
        <HeroPane t={t} tab={tab} assets={assets} />
      </ProjectLayout>
    </AppWindow>
  )
}
