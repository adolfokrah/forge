import { useEffect } from 'react'
import { useDefaultLayout, usePanelRef, type PanelSize } from 'react-resizable-panels'
import { useUi } from '@renderer/stores/ui'

/**
 * The window's sidebar column: its remembered width, and shown or hidden. Hiding it
 * (the sidebar's button, ⌘B) collapses the column; dragging it shut hides it too.
 */
export function useAppShell(): {
  layout: ReturnType<typeof useDefaultLayout>
  sidebarPanel: ReturnType<typeof usePanelRef>
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  onSidebarResize: (size: PanelSize) => void
} {
  const layout = useDefaultLayout({ id: 'forge.shell', storage: localStorage })
  const sidebarPanel = usePanelRef()
  const { sidebarOpen, setSidebarOpen } = useUi()

  useEffect(() => {
    const p = sidebarPanel.current
    if (!p) return
    if (!sidebarOpen && !p.isCollapsed()) p.collapse()
    if (sidebarOpen && p.isCollapsed()) p.expand()
  }, [sidebarOpen, sidebarPanel])

  const onSidebarResize = (size: PanelSize): void => {
    const shown = size.inPixels > 0
    if (shown !== useUi.getState().sidebarOpen) setSidebarOpen(shown)
  }

  return { layout, sidebarPanel, sidebarOpen, setSidebarOpen, onSidebarResize }
}
