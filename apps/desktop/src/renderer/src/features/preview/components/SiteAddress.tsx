import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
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
 * The site tab's address (frames: .url .field): "localhost /about", or a passing note.
 * Clicking it lists the site's pages; typing a path goes there.
 */
export function SiteAddress({
  projectId,
  url,
  active,
  note
}: {
  projectId: string
  url: string | null
  active: boolean
  note: string | null
}): React.JSX.Element {
  const { host, path, hint, pages, menu, goTyped } = useSiteAddress({
    projectId,
    url,
    active,
    note
  })
  return (
    <Popover open={menu.open} onOpenChange={menu.setOpen}>
      <PopoverTrigger asChild disabled={!active}>
        <Button
          variant="outline"
          title="Switch page"
          aria-label="Address"
          className={cn(
            ADDRESS_FIELD,
            'cursor-default justify-start font-normal hover:bg-ink hover:text-text-muted disabled:opacity-100'
          )}
        >
          {hint ? (
            <span className="truncate">{hint}</span>
          ) : (
            <>
              <b className="font-normal text-paper">{host || 'Preview'}</b>
              {host && <span className="truncate">{path}</span>}
            </>
          )}
        </Button>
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
                  <span className="flex-1 truncate font-mono text-[13px]">{p.label}</span>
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
