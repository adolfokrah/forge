import { cn } from '@renderer/lib/cn'
import { FRAME_AT, FRAME_H, FRAME_W } from '../../lib/artifacts-scene'
import { BakeryHero } from '../site/BakeryHero'

/** One frame on the board: its head (name, size, state) and the sketch inside. */
export function ArtFrame({
  id,
  name,
  zoom,
  shown,
  sketching,
  selected,
  headline,
  retyping,
  build
}: {
  id: string
  name: string
  zoom: number
  shown: boolean
  sketching: boolean
  selected: boolean
  headline?: string
  retyping: boolean
  build: 'building' | 'built' | null
}): React.JSX.Element {
  const k = 1 / zoom
  const at = FRAME_AT[id]
  return (
    <div
      className={cn('art-frame tour-in', shown && 'on', selected && 'sel live')}
      style={{ left: at.x, top: at.y, width: FRAME_W }}
      data-tour={`frame-${id}`}
    >
      <div
        className="art-frame-head"
        style={{ fontSize: 12 * k, top: -26 * k, height: 22 * k, gap: 6 * k }}
      >
        <span className="name">{name}</span>
        <span className="size">Desktop 1280</span>
        {sketching && <span className="pill sketching">Sketching…</span>}
        {build === 'building' && <span className="pill building">Building…</span>}
        {build === 'built' && <span className="pill built">Built</span>}
      </div>
      <div
        className={cn('art-frame-body tour-frame-body', sketching && 'sketching')}
        style={{ height: FRAME_H, '--tour-k': k } as React.CSSProperties}
      >
        <BakeryHero
          variant={id as 'bold' | 'editorial' | 'split'}
          rounded={false}
          headline={headline}
          headlineAnchor={selected ? 'frame-headline' : undefined}
          retyping={retyping}
        />
      </div>
    </div>
  )
}
