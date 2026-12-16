import {
  ArrowsInLineHorizontal,
  ArrowsOutLineHorizontal,
  DotsThree as Ellipsis,
  SidebarSimple as PanelRight,
  Plus,
  Trash as Trash2
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'

/** The chat column's top row: the chat's title, its menu, full width, and hiding the chat. Drags the window. */
export function ChatHeaderView({
  title,
  wide,
  toggleWide,
  hideChat,
  newChat,
  deleteChat,
  canDelete
}: {
  title: string
  /** The chat has the whole width (the pane is closed). */
  wide: boolean
  toggleWide: () => void
  hideChat: () => void
  newChat: () => void
  deleteChat: () => void
  canDelete: boolean
}): React.JSX.Element {
  return (
    <header
      className={cn(
        'app-drag flex h-[42px] flex-none items-center gap-[10px] pl-[calc(14px+var(--shell-inset))]',
        // With the pane closed the chat reaches the window's right edge: Windows' and
        // Linux's window buttons sit there, so the header's own buttons stay clear of them.
        wide ? 'pr-[calc(14px+var(--window-controls))]' : 'pr-[14px]'
      )}
    >
      <b className="min-w-0 flex-1 truncate font-medium">{title}</b>
      <span className="flex items-center gap-[2px] text-text-faint">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-xs" title="Chat options" className="text-text-faint">
              <Ellipsis className="size-[15px]" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onSelect={newChat}>
              <Plus />
              New chat
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" disabled={!canDelete} onSelect={deleteChat}>
              <Trash2 />
              Delete this chat
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="ghost"
          size="icon-xs"
          title={wide ? 'Show tabs' : 'Chat full width'}
          aria-label={wide ? 'Show tabs' : 'Chat full width'}
          aria-pressed={wide}
          className="text-text-faint"
          onClick={toggleWide}
        >
          {wide ? (
            <ArrowsInLineHorizontal className="size-[15px]" />
          ) : (
            <ArrowsOutLineHorizontal className="size-[15px]" />
          )}
        </Button>
        {!wide && (
          <Button
            variant="ghost"
            size="icon-xs"
            title="Hide chat"
            className="text-text-faint"
            onClick={hideChat}
          >
            <PanelRight className="size-[15px]" />
          </Button>
        )}
      </span>
    </header>
  )
}
