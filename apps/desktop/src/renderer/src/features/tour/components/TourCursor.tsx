import { cn } from '@renderer/lib/cn'

/** The clip's mouse pointer, with a ring while it clicks. Moved by the stage's camera hook. */
export function TourCursor({
  ref,
  clicking
}: {
  ref: React.Ref<HTMLDivElement>
  clicking: boolean
}): React.JSX.Element {
  return (
    <div ref={ref} className={cn('tour-cursor', clicking && 'clicking')}>
      <span className="tour-cursor-ring" />
      <svg width="22" height="30" viewBox="0 0 14 20">
        <path
          d="M1 1 L1 16 L4.6 12.6 L7.2 18.6 L9.6 17.6 L7 11.8 L12 11.8 Z"
          fill="#fff"
          stroke="#111"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
