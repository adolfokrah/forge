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

/** "+" at the end of the pane's tabs: a new browser tab, or a closed tab (Code, History…) back. */
export function NewTabButton({
  closed,
  canBrowse,
  openBrowserTab,
  openTool
}: {
  closed: ToolTab[]
  /** Browser tabs open once the preview runs. */
  canBrowse: boolean
  openBrowserTab: () => void
  openTool: (t: ToolTab) => void
}): React.JSX.Element {
  if (!closed.length)
    return (
      <Button
        variant="ghost"
        size="icon"
        title="New tab"
        aria-label="New tab"
        className={cn(ROW_ICON_BUTTON, 'ml-[2px]')}
        disabled={!canBrowse}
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
        <DropdownMenuItem disabled={!canBrowse} onSelect={openBrowserTab}>
          <Icon name="globe" /> Browser tab
        </DropdownMenuItem>
        <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
        {TOOL_TABS.filter((t) => closed.includes(t.id)).map((t) => (
          <DropdownMenuItem key={t.id} onSelect={() => openTool(t.id)}>
            <Icon name={t.icon} /> {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
