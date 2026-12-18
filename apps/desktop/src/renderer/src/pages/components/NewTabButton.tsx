import { Plus } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Kbd, KbdGroup } from '@renderer/components/ui/kbd'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import type { NewTabOption } from '../hooks/useNewTabOptions'
import { ROW_ICON_BUTTON } from '../lib/pane-classes'

/**
 * "+" at the end of the pane's tabs: a new browser tab, the site's own tab back once
 * closed, or a closed tool tab (Code, History…) back. Only a browser tab to open: no menu.
 */
export function NewTabButton({ options }: { options: NewTabOption[] }): React.JSX.Element {
  const [only] = options
  if (options.length === 1)
    return (
      <Button
        variant="ghost"
        size="icon"
        title="New tab"
        aria-label="New tab"
        className={cn(ROW_ICON_BUTTON, 'ml-[2px]')}
        onClick={only.open}
      >
        <Plus />
      </Button>
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="New tab"
          aria-label="New tab"
          className={cn(ROW_ICON_BUTTON, 'ml-[2px]')}
        >
          <Plus />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-[240px] p-[6px]"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {options.map((o, i) => (
          <div key={o.id}>
            {i > 0 && o.group !== options[i - 1].group && (
              <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
            )}
            <DropdownMenuItem onSelect={o.open}>
              <Icon name={o.icon} /> {o.label}
              {o.keys && (
                <KbdGroup className="ml-auto gap-0">
                  {o.keys.map((k) => (
                    <Kbd key={k} className="h-auto min-w-0 bg-transparent px-[1px] text-text-faint">
                      {k}
                    </Kbd>
                  ))}
                </KbdGroup>
              )}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
