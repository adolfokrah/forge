import type { IconProps } from './icon-props'

/** Google Play's mark, in its colours (from @lobehub/icons, MIT, as in the desktop app). */
export function GooglePlayIcon({ className = 'size-4' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path fill="#4285F4" stroke="#4285F4" strokeWidth=".6" d="M3.3 1.8v20.4L13.5 12z" />
      <path fill="#34A853" stroke="#34A853" strokeWidth=".6" d="M3.3 1.8l13.1 7.3-2.9 2.9z" />
      <path fill="#EA4335" stroke="#EA4335" strokeWidth=".6" d="M3.3 22.2l10.2-10.2 2.9 2.9z" />
      <path fill="#FBBC04" stroke="#FBBC04" strokeWidth=".6" d="M13.5 12l2.9-2.9 4.7 2.6c.4.2.4.4 0 .6l-4.7 2.6z" />
    </svg>
  )
}
