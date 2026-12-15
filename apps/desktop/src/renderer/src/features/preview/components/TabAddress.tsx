import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useTabAddress } from '../hooks/useTabAddress'
import { ADDRESS_FIELD } from '../lib/address-classes'

/** The address field for a tab that isn't the site: type an address or a search. */
export function TabAddress({ tab }: { tab: PreviewTab }): React.JSX.Element {
  const a = useTabAddress(tab)
  return (
    <label
      className={cn(ADDRESS_FIELD, 'focus-within:border-text-faint')}
      title={a.error ?? undefined}
    >
      <Icon
        name={a.error ? 'warning' : tab.url.startsWith('https:') ? 'lock' : 'globe'}
        className="size-[13px] flex-none text-text-faint"
      />
      <input
        key={tab.id}
        className="h-full min-w-0 flex-1 bg-transparent text-paper outline-none placeholder:text-text-faint"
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
    </label>
  )
}
