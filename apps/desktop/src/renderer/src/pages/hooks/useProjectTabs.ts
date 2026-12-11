import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { useChatTarget } from '@renderer/features/chat/composerOptions'
import type { Tab } from '../lib/project-tabs'

/**
 * Which editor tab is showing, which lazy tabs were opened, and the closable Connectors
 * tab; also opens tabs asked for from the title bar, chat suggestions and the palette.
 */
export function useProjectTabs(projectId: string): {
  tab: Tab
  show: (t: Tab) => void
  codeOpened: boolean
  artifactsOpened: boolean
  connectorsOpen: boolean
  connectorFocus: string | null
  closeConnectors: () => void
} {
  const { connectorsRequest, tabRequest } = useUi()
  const [tab, setTab] = useState<Tab>('preview')
  // Keep the Code tab mounted once opened, so open files and scroll survive tab switches.
  const [codeOpened, setCodeOpened] = useState(false)
  // Artifacts too: the board keeps where you were looking.
  const [artifactsOpened, setArtifactsOpened] = useState(false)
  const setTarget = useChatTarget((s) => s.setTarget)
  // Settings opens like a VS Code editor tab: it appears when opened and can be closed.
  const [connectorsOpen, setConnectorsOpen] = useState(false)
  const [connectorFocus, setConnectorFocus] = useState<string | null>(null)
  const seenConnectors = useRef(connectorsRequest.n)

  const show = (t: Tab): void => {
    setTab(t)
    if (t === 'code') setCodeOpened(true)
    if (t === 'artifacts') setArtifactsOpened(true)
    // The chat follows: messages from Artifacts sketch frames, from the Preview change the site.
    if (t === 'artifacts' || t === 'preview')
      setTarget(projectId, t === 'artifacts' ? 'artifacts' : 'site')
  }

  // The title bar's plug (or a chat suggestion) asks for the Connectors tab.
  useEffect(() => {
    if (connectorsRequest.n === seenConnectors.current) return
    seenConnectors.current = connectorsRequest.n
    const t = setTimeout(() => {
      setConnectorsOpen(true)
      setConnectorFocus(connectorsRequest.id)
      setTab('connectors')
    }, 0)
    return () => clearTimeout(t)
  }, [connectorsRequest])

  // The command palette's "View: …" commands.
  const seenTab = useRef(tabRequest.n)
  useEffect(() => {
    if (tabRequest.n === seenTab.current) return
    seenTab.current = tabRequest.n
    const t = setTimeout(() => {
      show(tabRequest.tab)
    }, 0)
    return () => clearTimeout(t)
  }, [tabRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  const closeConnectors = (): void => {
    setConnectorsOpen(false)
    if (tab === 'connectors') setTab('preview')
  }

  return {
    tab,
    show,
    codeOpened,
    artifactsOpened,
    connectorsOpen,
    connectorFocus,
    closeConnectors
  }
}
