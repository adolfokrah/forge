// Feature visuals: single pieces of the real Forge app (rendered from /scenes),
// on the studio's own background. Still images, 2x for sharp screens.

/** One feature visual: a still of a piece of the Forge app on the studio's background. */
export function ImageCard({
  name,
  label,
  fade,
  zoom,
  origin,
  lift
}: {
  name: string
  label: string
  /** Edges the piece runs off, which fade out instead of looking cut (e.g. "left bottom"). */
  fade?: string
  /** Zooms the piece in (e.g. 1.3) from `origin`, so about a third of it runs off the faded
   *  edge and fades away. */
  zoom?: number
  /** The point the zoom grows from (CSS transform-origin), on the side opposite the fade. */
  origin?: string
  /** Moves the piece up by this share of the card's height (e.g. "10%"). */
  lift?: string
}): React.JSX.Element {
  return (
    <div
      className="feature-card relative overflow-hidden rounded-xl"
      style={{ aspectRatio: '5 / 4' }}
    >
      <img
        src={`/cards/${name}.jpg`}
        alt={label}
        width={1000}
        height={800}
        loading="lazy"
        decoding="async"
        className="feature-card__media"
        data-fade={fade}
        data-zoom={zoom ? '' : undefined}
        style={zoom ? { transform: `${lift ? `translateY(-${lift}) ` : ''}scale(${zoom})`, transformOrigin: origin } : undefined}
      />
    </div>
  )
}
