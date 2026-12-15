import { Plus } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { TOOL_TABS, type ToolTab } from '../lib/project-tabs'
import { ROW_ICON_BUTTON } from '../lib/pane-classes'

/**
 * "+" at the end of the pane's tabs: a new browser tab (with or without the site running),
 * the site's own tab back once closed, or a closed tool tab (Code, History…) back.
 */
export function NewTabButton({
  closed,
  openBrowserTab,
  siteLabel,
  openSite,
  openTool
}: {
  closed: ToolTab[]
  openBrowserTab: () => void
  /** The closed site tab's name ("Shop · Preview"), or null when it's in the row. */
  siteLabel: string | null
  openSite: () => void
  openTool: (t: ToolTab) => void
}): React.JSX.Element {
  if (!closed.length && !siteLabel)
    return (
      <Button
        variant="ghost"
        size="icon"
        title="New tab"
        aria-label="New tab"
        className={cn(ROW_ICON_BUTTON, 'ml-[2px]')}
        onClick={openBrowserTab}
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
        className="w-[200px] p-[6px]"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <DropdownMenuItem onSelect={openBrowserTab}>
          <Icon name="globe" /> Browser tab
        </DropdownMenuItem>
        {siteLabel && (
          <DropdownMenuItem onSelect={openSite}>
            <Icon name="browser" /> {siteLabel}
          </DropdownMenuItem>
        )}
        {closed.length > 0 && <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />}
        {TOOL_TABS.filter((t) => closed.includes(t.id)).map((t) => (
          <DropdownMenuItem key={t.id} onSelect={() => openTool(t.id)}>
            <Icon name={t.icon} /> {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
