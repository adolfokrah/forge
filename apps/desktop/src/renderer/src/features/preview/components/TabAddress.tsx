import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import { useTabAddress } from '../hooks/useTabAddress'

/**
 * A browser tab's address field (the site's too: its local address): type an address or a
 * search. `note` stands in for the address for a moment ("Added to your message").
 */
export function TabAddress({
  tab,
  note = null
}: {
  tab: PreviewTab
  note?: string | null
}): React.JSX.Element {
  const a = useTabAddress(tab)
  return (
    <InputGroup
      title={a.error ?? undefined}
      className="h-7 min-w-0 flex-1 rounded-[7px] border-line bg-ink shadow-none dark:bg-ink has-[[data-slot=input-group-control]:focus-visible]:border-text-faint has-[[data-slot=input-group-control]:focus-visible]:ring-0"
    >
      <InputGroupAddon className="py-0 pl-[10px]">
        <Icon
          name={a.error ? 'warning' : tab.url.startsWith('https:') ? 'lock' : 'globe'}
          className="size-[13px] text-text-faint"
        />
      </InputGroupAddon>
      <InputGroupInput
        key={tab.id}
        className="h-full px-2 pl-2 text-[14px] text-paper placeholder:text-text-faint"
        aria-label="Address"
        placeholder="Type an address or search"
        spellCheck={false}
        autoFocus={a.blank}
        value={note ?? a.value}
        readOnly={!!note}
        onChange={(e) => a.setValue(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') a.go()
          if (e.key === 'Escape') a.reset()
        }}
      />
    </InputGroup>
  )
}
