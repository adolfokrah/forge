import { recordedScript } from './lib/scenes'
import type { RecordRoute } from './lib/record-route'
import { TourStage } from './components/TourStage'
import { TourClip } from './components/TourClip'
import { HeroClip } from './components/hero/HeroClip'
import { useRecordedClip } from './hooks/useRecordedClip'

/**
 * One clip alone, filling the window, for recording the website's videos
 * (index.html#record-tour/<step or hero>?brand=…&assets=…). Played once.
 */
export function TourRecorder({ route }: { route: RecordRoute }): React.JSX.Element {
  const { clip, brand, assets } = route
  const script = recordedScript(clip)
  const t = useRecordedClip(clip, script)
  return (
    <div className="grid h-screen w-screen place-items-center bg-ink">
      <TourStage script={script} t={t}>
        {clip === 'hero' ? (
          <HeroClip t={t} assets={assets} />
        ) : (
          <TourClip id={clip} t={t} brand={brand} assets={assets} />
        )}
      </TourStage>
    </div>
  )
}
