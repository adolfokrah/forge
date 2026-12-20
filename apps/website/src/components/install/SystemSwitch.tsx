import { ALL_OS, OS_LABEL, type Os } from '../../lib/os'
import { d } from '../../lib/style'
import { OS_ICON } from '../icons/os-icons'

/** Switches the install steps between systems without downloading anything. */
export function SystemSwitch({
  os,
  onPick
}: {
  os: Os
  onPick: (os: Os) => void
}): React.JSX.Element {
  return (
    <div
      className="blur-in mt-6 inline-flex gap-0.5 rounded-[10px] border border-line bg-ink-2 p-1"
      style={d(280)}
      role="tablist"
      aria-label="Your computer"
    >
      {ALL_OS.map((o) => {
        const Icon = OS_ICON[o]
        const on = o === os
        return (
          <a
            key={o}
            href={`/install?os=${o}`}
            onClick={(e) => {
              e.preventDefault()
              onPick(o)
            }}
            role="tab"
            aria-selected={on}
            className={`flex items-center gap-1.5 rounded-[7px] px-3.5 py-2 text-[13px] transition-colors ${
              on ? 'bg-ink-3 text-paper shadow-[0_0_0_1px_#2a2a2a]' : 'text-muted hover:text-paper'
            }`}
          >
            <Icon className="size-3.5" />
            {OS_LABEL[o]}
          </a>
        )
      })}
    </div>
  )
}
