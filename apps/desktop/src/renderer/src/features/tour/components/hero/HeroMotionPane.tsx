import { MotionBar } from '@renderer/features/motion/components/MotionBar'
import { HERO, heroFilmAt } from '../../lib/hero-scene'
import { NOOP } from '../../lib/noop'
import { STRADA_FILM, STRADA_FILM_LENGTH } from '../../lib/strada-film'
import { STRADA_VIDEO } from '../../lib/strada'
import { StudioCompositions } from '../motion/StudioCompositions'
import { StudioPreview } from '../motion/StudioPreview'
import { StudioTimeline } from '../motion/StudioTimeline'
import { StradaFilmFrame } from '../motion/StradaFilmFrame'

/** The Motion tab in the hero video: the Strada 02 promo open in the editor, playing. */
export function HeroMotionPane({
  t,
  assets
}: {
  t: number
  assets: string | null
}): React.JSX.Element {
  const v = heroFilmAt(t, STRADA_FILM_LENGTH)
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MotionBar
        videos={[STRADA_VIDEO]}
        current={STRADA_VIDEO}
        onSelect={NOOP}
        onRename={NOOP}
        onReveal={NOOP}
        onDelete={NOOP}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-1 bg-ink p-1">
        <div className="flex min-h-0 flex-1 gap-1">
          <StudioCompositions thumb={<StradaFilmFrame v={1.2} width={64} assets={assets} />} />
          <StudioPreview
            v={v}
            length={STRADA_FILM_LENGTH}
            playing={t >= HERO.video.plays && v < STRADA_FILM_LENGTH - 0.1}
          >
            <StradaFilmFrame v={v} width={390} assets={assets} />
          </StudioPreview>
        </div>
        <StudioTimeline
          v={v}
          scenes={STRADA_FILM.map((s) => ({ at: s.at, title: s.label }))}
          length={STRADA_FILM_LENGTH}
        />
      </div>
    </div>
  )
}
