import { ART, headlineAt } from '../../lib/artifacts-scene'
import { ArtFrame } from './ArtFrame'

/** The board's frames, laid out and zoomed like the app's board. */
export function ArtWorld({
  t,
  view
}: {
  t: number
  view: { x: number; y: number; z: number }
}): React.JSX.Element {
  return (
    <div
      className="absolute top-0 left-0 origin-top-left"
      data-tour="art-world"
      style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
    >
      {ART.frames.map((f) => {
        const picked = f.id === 'bold'
        return (
          <ArtFrame
            key={f.id}
            id={f.id}
            name={f.name}
            zoom={view.z}
            shown={t >= f.at}
            sketching={t < f.drawn}
            selected={picked && t >= ART.selected}
            headline={picked ? headlineAt(t) : undefined}
            retyping={picked && t >= ART.retypeClick && t < ART.editsBar}
            build={!picked || t < ART.started ? null : t < ART.built ? 'building' : 'built'}
          />
        )
      })}
    </div>
  )
}
