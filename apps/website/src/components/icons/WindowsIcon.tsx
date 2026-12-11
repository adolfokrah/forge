import type { IconProps } from './icon-props'

/** The Windows mark, drawn as four panes. */
export function WindowsIcon({ className = 'size-4' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M2 4.2 10.2 3v8.4H2zM11.4 2.85 22 1.4v10H11.4zM2 12.6h8.2V21L2 19.8zM11.4 12.6H22v10l-10.6-1.45z" />
    </svg>
  )
}
