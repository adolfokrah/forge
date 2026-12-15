import { Sidebar as PanelLeft } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { useSidebar } from '@renderer/components/ui/sidebar'

/** While the sidebar is hidden: the button that brings it back, top left (after macOS's traffic lights). */
export function ShowSidebarButton(): React.JSX.Element {
  const { setOpen } = useSidebar()
  return (
    <Button
      variant="ghost"
      size="icon"
      title="Show sidebar (⌘B)"
      aria-label="Show sidebar"
      className="app-no-drag fixed top-[7px] left-[calc(var(--shell-inset)-34px)] z-30 size-7 rounded-[6px] text-text-faint hover:bg-ink-3 hover:text-paper"
      onClick={() => setOpen(true)}
    >
      <PanelLeft className="size-[15px]" />
    </Button>
  )
}
