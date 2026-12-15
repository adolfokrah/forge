import type { ArtifactFrame } from '@shared/models'

/** A saved version of a frame, drawn small: the page itself, scaled down, not clickable. */
export function VersionThumb({
  frame,
  base,
  at,
  width,
  height
}: {
  frame: ArtifactFrame
  base: string
  at: number
  /** The thumbnail's size on screen; the page's top is shown. */
  width: number
  height: number
}): React.JSX.Element {
  const k = width / frame.w
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-[5px] border border-line bg-white"
      style={{ width, height }}
    >
      <iframe
        title={`${frame.name}, version`}
        src={`${base}/${frame.id}.html?at=${at}`}
        sandbox="allow-scripts"
        scrolling="no"
        tabIndex={-1}
        loading="lazy"
        className="pointer-events-none block origin-top-left border-0"
        style={{ width: frame.w, height: height / k, transform: `scale(${k})` }}
      />
    </div>
  )
}
