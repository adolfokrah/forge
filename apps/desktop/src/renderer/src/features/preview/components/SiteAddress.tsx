import { Icon } from '@renderer/components/ui/Icon'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@renderer/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { cn } from '@renderer/lib/cn'
import { useSiteAddress } from '../hooks/useSiteAddress'
import { ADDRESS_FIELD } from '../lib/address-classes'

/**
 * The site tab's address (frames: .url .field): "localhost/about", or a mode's hint while
 * selecting or drawing. Clicking it lists the site's pages; typing a path goes there.
 */
export function SiteAddress({
  projectId,
  url,
  active,
  picking,
  drawing,
  note
}: {
  projectId: string
  url: string | null
  active: boolean
  picking: boolean
  drawing: boolean
  note: string | null
}): React.JSX.Element {
  const { host, path, hint, pages, menu, goTyped } = useSiteAddress({
    projectId,
    url,
    active,
    picking,
    drawing,
    note
  })
  return (
    <Popover open={menu.open} onOpenChange={menu.setOpen}>
      <PopoverTrigger asChild disabled={!active}>
        <button
          type="button"
          title="Switch page"
          aria-label="Address"
          className={cn(ADDRESS_FIELD, 'cursor-default text-left disabled:opacity-100')}
        >
          {hint ? (
            <span className="truncate">{hint}</span>
          ) : (
            <span className="truncate">
              <b className="font-normal text-paper">{host || 'Preview'}</b>
              {host ? path : ''}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[280px] p-[6px]">
        <Command>
          <CommandInput
            placeholder="Go to a page, like /about"
            aria-label="Go to page"
            value={menu.typed}
            onValueChange={menu.setTyped}
            onKeyDown={(e) => e.key === 'Enter' && goTyped()}
          />
          <CommandList>
            <CommandGroup heading="Pages">
              {pages.map((p) => (
                <CommandItem key={p.path} value={p.path} onSelect={() => menu.go(p.path)}>
                  <Icon name={p.path === '/' ? 'home' : 'file'} />
                  <span className="flex-1 truncate font-mono text-[12px]">{p.label}</span>
                  {p.current && <Icon name="check" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
