import { useEffect } from 'react'
import { useDefaultLayout, usePanelRef } from 'react-resizable-panels'
import { useUi } from '@renderer/stores/ui'

/** The workspace's panels: the remembered chat width, and the title bar's chat toggle. */
export function useWorkspacePanels(): {
  layout: ReturnType<typeof useDefaultLayout>
  chatPanel: ReturnType<typeof usePanelRef>
  chatHidden: boolean
} {
  // Remembers the chat width across launches, like VS Code's sidebar.
  const layout = useDefaultLayout({ id: 'forge.workspace', storage: localStorage })
  const chatPanel = usePanelRef()
  const { chatHidden } = useUi()

  // The title bar's chat toggle collapses or restores the chat panel.
  useEffect(() => {
    const p = chatPanel.current
    if (!p) return
    if (chatHidden && !p.isCollapsed()) p.collapse()
    if (!chatHidden && p.isCollapsed()) p.expand()
  }, [chatHidden, chatPanel])

  return { layout, chatPanel, chatHidden }
}
