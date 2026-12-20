import type { HistoryEntry } from '../lib/address-history'
import { Icon } from '@renderer/components/ui/Icon'
import { Command, CommandItem, CommandList } from '@renderer/components/ui/command'

/**
 * The matches under the address field: first what was typed (go there or search), then the
 * pages visited before, each with its title and address. The field keeps the keyboard, so
 * the highlighted row comes from outside; a click goes there without taking focus away.
 */
export function AddressSuggestions({
  typed,
  pages,
  active,
  onPick
}: {
  typed: string
  pages: HistoryEntry[]
  /** 0 is the typed text, then the pages in order. */
  active: number
  /** Called with the page's address, or null for what was typed. */
  onPick: (address: string | null) => void
}): React.JSX.Element {
  const rows: { key: string; address: string | null; title: string; sub: string | null }[] = [
    { key: 'typed', address: null, title: typed, sub: null },
    ...pages.map((p) => ({
      key: p.url,
      address: p.url,
      title: p.title || p.url,
      sub: p.title ? p.url : null
    }))
  ]
  return (
    <Command shouldFilter={false} value={rows[active]?.key} className="bg-transparent">
      <CommandList className="max-h-[320px] p-1">
        {rows.map((r) => (
          <CommandItem
            key={r.key}
            value={r.key}
            className="gap-3 rounded-[8px] px-2.5 py-1.5"
            onMouseDown={(e) => e.preventDefault()}
            onSelect={() => onPick(r.address)}
          >
            <Icon name={r.address ? 'history' : 'globe'} className="size-[15px] text-text-faint" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] text-paper">{r.title}</span>
              {r.sub && <span className="block truncate text-[12px] text-text-faint">{r.sub}</span>}
            </span>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}
