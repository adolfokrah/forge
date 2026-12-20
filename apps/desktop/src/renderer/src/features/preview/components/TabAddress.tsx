import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import { Popover, PopoverAnchor, PopoverContent } from '@renderer/components/ui/popover'
import { useAddressSuggestions } from '../hooks/useAddressSuggestions'
import { useTabAddress } from '../hooks/useTabAddress'
import { AddressSuggestions } from './AddressSuggestions'

/**
 * A browser tab's address field (the site's too: its local address): type an address or a
 * search, with the pages visited before offered underneath. `note` stands in for the
 * address for a moment ("Added to your message").
 */
export function TabAddress({
  tab,
  note = null
}: {
  tab: PreviewTab
  note?: string | null
}): React.JSX.Element {
  const a = useTabAddress(tab)
  const s = useAddressSuggestions(a.value, a.editing)
  const choose = (address: string | null): void => {
    s.close()
    if (address) a.goTo(address)
    else a.go()
  }
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (s.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      s.move(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'Enter') choose(s.open && s.active > 0 ? s.pages[s.active - 1].url : null)
    else if (e.key === 'Escape') {
      if (s.open) s.close()
      else a.reset()
    }
  }
  return (
    <Popover open={s.open}>
      <PopoverAnchor asChild>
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
            autoComplete="off"
            autoFocus={a.blank}
            value={note ?? a.value}
            readOnly={!!note}
            onChange={(e) => a.setValue(e.target.value)}
            onFocus={(e) => {
              e.target.select()
              s.focusProps.onFocus()
            }}
            onBlur={s.focusProps.onBlur}
            onKeyDown={onKeyDown}
          />
        </InputGroup>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-(--radix-popover-trigger-width) p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <AddressSuggestions typed={a.value} pages={s.pages} active={s.active} onPick={choose} />
      </PopoverContent>
    </Popover>
  )
}
