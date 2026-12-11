import type { ArtifactFrame } from '@shared/models'

/** A saved version of a frame, drawn small: the page itself, scaled down, not clickable. */
export function VersionThumb({
  frame,
  base,
  at,
  width
}: {
  frame: ArtifactFrame
  base: string
  at: number
  /** The preview's width on screen. */
  width: number
}): React.JSX.Element {
  const k = width / frame.w
  const h = Math.min(frame.h, frame.w * 0.75)
  return (
    <div className="art-vthumb" style={{ height: h * k }}>
      <iframe
        title={`${frame.name}, version`}
        src={`${base}/${frame.id}.html?at=${at}`}
        sandbox="allow-scripts"
        scrolling="no"
        tabIndex={-1}
        loading="lazy"
        style={{ width: frame.w, height: h, transform: `scale(${k})` }}
      />
    </div>
  )
}
