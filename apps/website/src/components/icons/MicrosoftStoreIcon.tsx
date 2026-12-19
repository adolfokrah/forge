import type { IconProps } from './icon-props'

/** The Microsoft Store, drawn as a shopping bag holding the four coloured Windows panes. */
export function MicrosoftStoreIcon({ className = 'size-4' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M8.5 7V5.5a3.5 3.5 0 0 1 7 0V7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M3 7h18v13.5A1.5 1.5 0 0 1 19.5 22h-15A1.5 1.5 0 0 1 3 20.5z" fill="currentColor" opacity=".16" />
      <path d="M7.5 10.5h4.2v4.2H7.5z" fill="#F25022" />
      <path d="M12.3 10.5h4.2v4.2h-4.2z" fill="#7FBA00" />
      <path d="M7.5 15.3h4.2v4.2H7.5z" fill="#00A4EF" />
      <path d="M12.3 15.3h4.2v4.2h-4.2z" fill="#FFB900" />
    </svg>
  )
}
