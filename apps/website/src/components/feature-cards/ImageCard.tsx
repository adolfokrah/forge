// Feature visuals: single pieces of the real Forge app (rendered from /scenes),
// on the studio's own background. Still images, 2x for sharp screens.

/** One feature visual: a still of a piece of the Forge app on the studio's background. */
export function ImageCard({
  name,
  label,
  fade
}: {
  name: string
  label: string
  /** Edges the piece runs off, which fade out instead of looking cut (e.g. "left bottom"). */
  fade?: string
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
      />
    </div>
  )
}
