import { pointIconPath } from '../../lib/point-icon'

/** A small line icon for a showcase point, picked by what it is about. */
export function PointIcon({ text }: { text: string }): React.JSX.Element {
  const d = pointIconPath(text)
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[18px]"
    >
      <path d={d} />
    </svg>
  )
}
