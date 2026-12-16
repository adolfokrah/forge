import { SCRIPTS } from './lib/scenes'
import type { RecordRoute } from './lib/record-route'
import { TourStage } from './components/TourStage'
import { TourClip } from './components/TourClip'
import { useRecordedClip } from './hooks/useRecordedClip'

/**
 * One tour clip alone, filling the window, for recording the website's videos
 * (index.html#record-tour/<step>?brand=…&assets=…). Played once, the same as in the tour.
 */
export function TourRecorder({ route }: { route: RecordRoute }): React.JSX.Element {
  const { clip, brand, assets } = route
  const t = useRecordedClip(clip)
  return (
    <div className="grid h-screen w-screen place-items-center bg-ink">
      <TourStage script={SCRIPTS[clip]} t={t}>
        <TourClip id={clip} t={t} brand={brand} assets={assets} />
      </TourStage>
    </div>
  )
}
