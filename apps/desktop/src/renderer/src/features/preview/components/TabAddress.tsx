import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { useTabAddress } from '../hooks/useTabAddress'

/** The address field for a tab that isn't the site: type an address or a search. */
export function TabAddress({ tab }: { tab: PreviewTab }): React.JSX.Element {
  const a = useTabAddress(tab)
  return (
    <div className="url-bar tab-address" title={a.error ?? undefined}>
      <Icon name={a.error ? 'warning' : tab.url.startsWith('https:') ? 'lock' : 'globe'} />
      <input
        key={tab.id}
        className="url-input"
        aria-label="Address"
        placeholder="Type an address or search"
        spellCheck={false}
        autoFocus={a.blank}
        value={a.value}
        onChange={(e) => a.setValue(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') a.go()
          if (e.key === 'Escape') a.reset()
        }}
      />
    </div>
  )
}
