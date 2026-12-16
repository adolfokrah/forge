import { Badge } from '@renderer/components/ui/badge'
import { frameOutline } from '@renderer/features/artifacts/lib/frame-look'
import { cn } from '@renderer/lib/cn'
import { FRAME_W } from '../../lib/artifacts-scene'
import { HERO_FRAME_H } from '../../lib/hero-scene'

/** One Strada page on the hero video's board, drawn like the app's: its name, state and the page. */
export function HeroFrame({
  id,
  name,
  x,
  y,
  zoom,
  selected,
  built,
  children
}: {
  id: string
  name: string
  x: number
  y: number
  zoom: number
  selected: boolean
  built: boolean
  children: React.ReactNode
}): React.JSX.Element {
  const k = 1 / zoom
  return (
    <div className="absolute" style={{ left: x, top: y, width: FRAME_W }} data-tour={`frame-${id}`}>
      <div
        className="absolute left-0 flex items-center whitespace-nowrap text-text-muted"
        style={{ fontSize: 11.5 * k, top: -23 * k, height: 17 * k, gap: 6 * k }}
      >
        <span className={cn(selected && 'text-paper')}>{name}</span>
        {built && (
          <Badge
            className="bg-brand/15 font-medium text-brand"
            style={{ fontSize: 10 * k, padding: `${k}px ${6 * k}px` }}
          >
            built
          </Badge>
        )}
      </div>
      <div
        className="relative overflow-hidden bg-white"
        style={{ height: HERO_FRAME_H, ...frameOutline('page', selected, k) }}
      >
        {children}
      </div>
    </div>
  )
}
