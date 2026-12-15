import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { useChatTarget } from '@renderer/features/chat/composerOptions'
import {
  DEFAULT_TOOL_TABS,
  withToolTab,
  withoutToolTab,
  type Tab,
  type ToolTab
} from '../lib/project-tabs'

/**
 * Which pane tab is showing, which tool tabs are open in the row (closable, reopened from
 * "+"), which lazy tabs were mounted, and the connector the Connectors page should open at;
 * also opens tabs asked for from the sidebar, chat suggestions and the palette.
 */
export function useProjectTabs(projectId: string): {
  tab: Tab
  show: (t: Tab) => void
  openTools: ToolTab[]
  closeTool: (t: ToolTab) => void
  codeOpened: boolean
  artifactsOpened: boolean
  connectorFocus: string | null
} {
  const { connectorsRequest, tabRequest } = useUi()
  const [tab, setTab] = useState<Tab>('preview')
  const [openTools, setOpenTools] = useState<ToolTab[]>(DEFAULT_TOOL_TABS)
  // Keep the Code tab mounted once opened, so open files and scroll survive tab switches.
  const [codeOpened, setCodeOpened] = useState(false)
  // Artifacts too: the board keeps where you were looking.
  const [artifactsOpened, setArtifactsOpened] = useState(false)
  const setTarget = useChatTarget((s) => s.setTarget)
  const [connectorFocus, setConnectorFocus] = useState<string | null>(connectorsRequest.id)
  const seenConnectors = useRef(connectorsRequest.n)

  const show = (t: Tab): void => {
    setTab(t)
    if (t !== 'preview') setOpenTools((open) => withToolTab(open, t))
    if (t === 'code') setCodeOpened(true)
    if (t === 'artifacts') setArtifactsOpened(true)
    // The chat follows: messages from Artifacts sketch frames, from the Preview change the site.
    if (t === 'artifacts' || t === 'preview')
      setTarget(projectId, t === 'artifacts' ? 'artifacts' : 'site')
  }

  const closeTool = (t: ToolTab): void => {
    setOpenTools((open) => withoutToolTab(open, t))
    if (tab === t) show('preview')
  }

  // The sidebar's Connectors (or a chat suggestion) may ask for one connector.
  useEffect(() => {
    if (connectorsRequest.n === seenConnectors.current) return
    seenConnectors.current = connectorsRequest.n
    const t = setTimeout(() => setConnectorFocus(connectorsRequest.id), 0)
    return () => clearTimeout(t)
  }, [connectorsRequest])

  // The sidebar's and the command palette's tab requests (Neon is a page, not a tab).
  const seenTab = useRef(tabRequest.n)
  useEffect(() => {
    if (tabRequest.n === seenTab.current) return
    seenTab.current = tabRequest.n
    const want = tabRequest.tab
    if (want === 'neon') return
    const t = setTimeout(() => {
      show(want)
    }, 0)
    return () => clearTimeout(t)
  }, [tabRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  return { tab, show, openTools, closeTool, codeOpened, artifactsOpened, connectorFocus }
}
