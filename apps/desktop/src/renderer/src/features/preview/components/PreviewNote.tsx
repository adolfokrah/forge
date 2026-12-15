import { STATE_TILE } from '../lib/problem-classes'

/** A centred note in the preview's well: a tile, a line of text, and an action under it. */
export function PreviewNote({
  icon,
  text,
  children
}: {
  icon: React.ReactNode
  text: React.ReactNode
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="flex max-w-[420px] flex-col items-center text-center">
      <div className={STATE_TILE}>{icon}</div>
      <p className="mb-[14px] text-[14px] leading-[1.55] text-text-muted">{text}</p>
      {children}
    </div>
  )
}
