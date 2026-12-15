import { useEffect, useRef } from 'react'
import { useDefaultLayout, useGroupRef, usePanelRef, type Layout } from 'react-resizable-panels'
import { useUi } from '@renderer/stores/ui'

/**
 * The workspace's panels: the remembered chat width, hiding the chat, and hiding the pane so
 * the chat takes the whole width.
 */
export function useWorkspacePanels(): {
  layout: ReturnType<typeof useDefaultLayout>
  chatPanel: ReturnType<typeof usePanelRef>
  groupRef: ReturnType<typeof useGroupRef>
  chatHidden: boolean
  paneHidden: boolean
} {
  // Remembers the chat width across launches, like VS Code's sidebar.
  const layout = useDefaultLayout({ id: 'forge.workspace', storage: localStorage })
  const chatPanel = usePanelRef()
  const groupRef = useGroupRef()
  const { chatHidden, paneHidden } = useUi()

  // The title bar's chat toggle collapses or restores the chat panel.
  useEffect(() => {
    const p = chatPanel.current
    if (!p) return
    if (chatHidden && !p.isCollapsed()) p.collapse()
    if (!chatHidden && p.isCollapsed()) p.expand()
  }, [chatHidden, chatPanel])

  // The chat's full-width toggle collapses or restores the pane.
  // Hiding the pane gives the chat the whole width; showing it puts back the layout from
  // before. A frame later, so the chat's larger maximum (100%, see Project.tsx) applies first.
  const before = useRef<Layout | null>(null)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const group = groupRef.current
      if (!group) return
      const now = group.getLayout()
      if (paneHidden && (now.editor ?? 0) > 0) {
        before.current = now
        group.setLayout({ ...now, chat: 100, editor: 0 })
      }
      // (The chat's maximum dropping back may already have shrunk it, so restore by what's saved.)
      if (!paneHidden && before.current && !chatHidden) {
        group.setLayout(before.current)
        before.current = null
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [paneHidden, chatHidden, groupRef])

  return { layout, chatPanel, groupRef, chatHidden, paneHidden }
}
