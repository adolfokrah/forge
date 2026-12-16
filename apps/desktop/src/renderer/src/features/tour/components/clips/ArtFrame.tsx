import { Badge } from '@renderer/components/ui/badge'
import { frameOutline } from '@renderer/features/artifacts/lib/frame-look'
import { cn } from '@renderer/lib/cn'
import { FRAME_AT, FRAME_H, FRAME_W } from '../../lib/artifacts-scene'
import { BakeryHero } from '../site/BakeryHero'
import { BoldFrame } from './BoldFrame'

/** One frame on the board, drawn like the app's: its title row (name, state) and the sketch. */
export function ArtFrame({
  id,
  name,
  zoom,
  shown,
  sketching,
  selected,
  t,
  retyping,
  build
}: {
  id: string
  name: string
  zoom: number
  shown: boolean
  sketching: boolean
  selected: boolean
  /** The clip's time (the bold frame's headline is retyped). */
  t: number
  retyping: boolean
  build: 'building' | 'built' | null
}): React.JSX.Element {
  const k = 1 / zoom
  const at = FRAME_AT[id]
  const tag = { fontSize: 10 * k, padding: `${k}px ${6 * k}px`, gap: 4 * k }
  return (
    <div
      className={cn('tour-in absolute', shown && 'on')}
      style={{ left: at.x, top: at.y, width: FRAME_W }}
      data-tour={`frame-${id}`}
    >
      <div
        className="absolute left-0 flex items-center whitespace-nowrap text-text-muted"
        style={{ fontSize: 11.5 * k, top: -23 * k, height: 17 * k, gap: 6 * k }}
      >
        <span className={cn(selected && 'text-paper')}>{name}</span>
        {sketching && (
          <Badge variant="outline" style={tag}>
            Sketching…
          </Badge>
        )}
        {build === 'building' && (
          <Badge variant="outline" style={tag}>
            Building…
          </Badge>
        )}
        {build === 'built' && (
          <Badge className="bg-brand/15 font-medium text-brand" style={tag}>
            built
          </Badge>
        )}
      </div>
      <div
        className={cn('tour-frame-body relative', sketching && 'sketching')}
        style={
          {
            height: FRAME_H,
            '--tour-k': k,
            ...frameOutline('page', selected, k)
          } as React.CSSProperties
        }
      >
        {id === 'bold' ? (
          <BoldFrame
            t={t}
            headlineAnchor={selected ? 'frame-headline' : undefined}
            retyping={retyping}
          />
        ) : (
          <BakeryHero variant={id as 'editorial' | 'split'} rounded={false} />
        )}
      </div>
    </div>
  )
}
