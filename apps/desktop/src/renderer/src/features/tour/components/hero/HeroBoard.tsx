import {
  HERO,
  HERO_BUILD_ROWS,
  HERO_FRAMES,
  HERO_ROW,
  heroBoardAt,
  heroBuildAt
} from '../../lib/hero-scene'
import { ArtTopPills } from '../clips/ArtTopPills'
import { ArtDock } from '../clips/ArtDock'
import { ArtFrameActions } from '../clips/ArtFrameActions'
import { ArtBuildDialog } from '../clips/ArtBuildDialog'
import { StradaFrameBody } from '../site/StradaFrameBody'
import { HeroFrame } from './HeroFrame'

/**
 * The Design tab in the hero video: the whole Strada site as pages on the board. All of
 * them are selected and built, first as the website, then as the mobile app.
 */
export function HeroBoard({ t, assets }: { t: number; assets: string | null }): React.JSX.Element {
  const view = heroBoardAt(t)
  const selected = t >= HERO.website.selected
  const build = heroBuildAt(t)
  return (
    <div className="relative flex min-h-0 flex-1">
      <div className="relative min-w-0 flex-1 overflow-hidden bg-ink" data-tour="art-board">
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        >
          {HERO_FRAMES.map((f) => (
            <HeroFrame
              key={f.id}
              id={f.id}
              name={f.name}
              x={f.x}
              y={f.y}
              zoom={view.z}
              selected={selected}
              built={t >= HERO.website.done}
            >
              <StradaFrameBody page={f.id} assets={assets} />
            </HeroFrame>
          ))}
        </div>
        {/* Where the row of pages sits, for the camera's close look (it draws nothing). */}
        <div
          className="pointer-events-none absolute"
          data-tour="board-row"
          style={{
            left: view.x,
            top: view.y - HERO_ROW.labelAbove * view.z,
            width: HERO_ROW.width * view.z,
            height: (HERO_ROW.height + HERO_ROW.labelAbove) * view.z
          }}
        />
        <ArtTopPills />
        {selected && !build.open && <ArtFrameActions name="4 frames" />}
        <ArtDock zoom={view.z} />
      </div>
      {build.open && (
        <ArtBuildDialog
          subtitle="Strada · 4 frames"
          rows={HERO_BUILD_ROWS}
          as={build.as}
          choices={['site', 'app', 'video']}
          ask={build.as === 'app' ? HERO.mobile.ask : HERO.website.ask}
        />
      )}
    </div>
  )
}
