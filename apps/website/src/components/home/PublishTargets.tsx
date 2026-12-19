import { AppleIcon } from '../icons/AppleIcon'
import { GooglePlayIcon } from '../icons/GooglePlayIcon'
import { MicrosoftStoreIcon } from '../icons/MicrosoftStoreIcon'

function GlobeIcon({ className }: { className?: string }): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9S9.6 5.5 12 3z" />
    </svg>
  )
}

const TARGETS = [
  { name: 'Website', Icon: GlobeIcon },
  { name: 'App Store', Icon: AppleIcon },
  { name: 'Google Play', Icon: GooglePlayIcon },
  { name: 'Microsoft Store', Icon: MicrosoftStoreIcon }
]

/** Where Publish puts things: the web, and the phone and desktop app stores. */
export function PublishTargets(): React.JSX.Element {
  return (
    <ul className="mt-8 grid max-w-[46ch] grid-cols-4 gap-2.5 sm:gap-3" aria-label="Where you can publish">
      {TARGETS.map(({ name, Icon }) => (
        <li key={name} className="group/pt flex flex-col items-center gap-2.5 text-center">
          <span className="grid aspect-square w-full max-w-[84px] place-items-center rounded-xl border border-line bg-gradient-to-b from-ink-3 to-ink-2 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-colors duration-200 group-hover/pt:border-faint/60">
            <Icon className="size-7" />
          </span>
          <span className="text-[13px] leading-snug text-muted">{name}</span>
        </li>
      ))}
    </ul>
  )
}
