import { useMounted } from '../../hooks/useMounted'
import { useWindowScale } from '../../hooks/useWindowScale'

/** The stage's size in the app's own pixels; it's shrunk to fit the showcase column. */
const W = 1000
const H = 800

/**
 * One feature visual: pieces of the Forge app drawn in HTML on a 1000x800 stage, shrunk to
 * fit the card. A still picture: nothing inside can be clicked or focused. Its pieces are
 * drawn once the section's island starts, so their photos don't load with the page.
 */
export function CardStage({
  label,
  fade,
  zoom,
  origin,
  lift,
  children
}: {
  /** What the picture shows, for screen readers. */
  label: string
  /** Edges the pieces run off, which fade out instead of looking cut (e.g. "left bottom"). */
  fade?: string
  /** Zooms the stage in (e.g. 1.3) from `origin`, so part of it runs off the faded edge. */
  zoom?: number
  /** The point the zoom grows from (CSS transform-origin), on the side opposite the fade. */
  origin?: string
  /** Moves the stage up by this share of the card's height (e.g. "10%"). */
  lift?: string
  children: React.ReactNode
}): React.JSX.Element {
  const fit = useWindowScale<HTMLDivElement>(W, false)
  const mounted = useMounted()
  return (
    <div
      ref={fit.ref}
      className="feature-card relative overflow-hidden rounded-xl"
      style={{ aspectRatio: '5 / 4' }}
    >
      <div
        className="feature-card__media"
        data-fade={fade}
        data-zoom={zoom ? '' : undefined}
        style={
          zoom
            ? {
                transform: `${lift ? `translateY(-${lift}) ` : ''}scale(${zoom})`,
                transformOrigin: origin
              }
            : undefined
        }
      >
        <div role="img" aria-label={label} style={{ width: W, height: H, zoom: fit.scale }}>
          <div inert className="am am-font relative h-full w-full select-none">
            {mounted && children}
          </div>
        </div>
      </div>
    </div>
  )
}
