// Feature visuals: single pieces of the real Forge app (rendered from /scenes),
// on the studio's own background. Still images, 2x for sharp screens.

function ImageCard({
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
    <div className="feature-card relative overflow-hidden rounded-xl" style={{ aspectRatio: '5 / 4' }}>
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

export const DescribeCard = (): React.JSX.Element => (
  <ImageCard name="describe" fade="top" label="Forge's chat: a sale banner was requested with a screenshot, and Forge lists the steps it took" />
)
export const FigmaCard = (): React.JSX.Element => (
  <ImageCard name="figma" fade="right" label="Forge's chat box with the attach menu open: Image or PDF, Website link, and Figma design" />
)
export const PublishCard = (): React.JSX.Element => (
  <ImageCard name="publish" fade="left" label="Forge's Publish popover: the site is live at its free address" />
)
export const VisitorsCard = (): React.JSX.Element => (
  <ImageCard name="visitors" fade="right bottom" label="Forge's Analytics: live visitors, visitor counts and a world map of where they come from" />
)
