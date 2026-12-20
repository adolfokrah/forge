import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { useChatTarget } from '@renderer/features/chat/composerOptions'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { previewTab } from '@renderer/queries/preview'
import {
  FRESH_PANE,
  hasOpenTabs,
  paneClosingSite,
  paneShowing,
  withoutToolTab,
  type Tab,
  type ToolTab
} from '../lib/project-tabs'

/**
 * Which pane tab is showing, which tool tabs are open in the row (closable, reopened from
 * "+"), which lazy tabs were mounted (kept per project while Forge runs), and the connector
 * the Connectors page should open at; also opens tabs asked for from the sidebar, chat
 * suggestions and the palette.
 */
export function useProjectTabs(
  projectId: string,
  /** The tab the project opens on: Motion for a video project, else the Preview. */
  opensOn: Tab = 'preview'
): {
  tab: Tab
  show: (t: Tab) => void
  openTools: ToolTab[]
  closeTool: (t: ToolTab) => void
  codeOpened: boolean
  artifactsOpened: boolean
  motionOpened: boolean
  /** The site's own tab was closed from the row. */
  siteClosed: boolean
  /** Closes the site's tab (showing `otherTab`, a browser tab, if there is one). */
  closeSite: (otherTab: number | null) => void
  /** Brings the site's tab back and shows it. */
  openSite: () => void
  connectorFocus: string | null
} {
  const { connectorsRequest, tabRequest } = useUi()
  const saved = useProjectTabsStore((s) => s.byProject[projectId])
  const update = useProjectTabsStore((s) => s.update)
  const pane = saved ?? FRESH_PANE
  const setTarget = useChatTarget((s) => s.setTarget)
  const [connectorFocus, setConnectorFocus] = useState<string | null>(connectorsRequest.id)
  const seenConnectors = useRef(connectorsRequest.n)

  const show = (t: Tab, reveal = true): void => {
    update(projectId, (p) => paneShowing(p, t))
    // Opening a tab brings the pane back when the chat had the whole width.
    if (reveal && useUi.getState().paneHidden) useUi.getState().setPaneHidden(false)
    // The chat follows: messages from Artifacts sketch frames, from Motion make videos, from
    // the Preview change the site.
    if (t === 'artifacts' || t === 'motion' || t === 'preview')
      setTarget(projectId, t === 'preview' ? 'site' : t)
  }

  const closeSite = (otherTab: number | null): void => {
    update(projectId, (p) => paneClosingSite(p, otherTab !== null))
    if (otherTab !== null) previewTab('switch', otherTab)
  }

  const openSite = (): void => {
    update(projectId, (p) => ({ ...p, siteClosed: false }))
    show('preview')
    previewTab('site', 0)
  }

  const closeTool = (t: ToolTab): void => {
    update(projectId, (p) => ({ ...p, openTools: withoutToolTab(p.openTools, t) }))
    if (pane.tab === t) show('preview')
  }

  // The sidebar's Connectors (or a chat suggestion) may ask for one connector.
  useEffect(() => {
    if (connectorsRequest.n === seenConnectors.current) return
    seenConnectors.current = connectorsRequest.n
    const t = setTimeout(() => setConnectorFocus(connectorsRequest.id), 0)
    return () => clearTimeout(t)
  }, [connectorsRequest])

  // A video project's pane shows Motion the first time (also right after Home makes it), any
  // other project's Design; after that it keeps the tabs it had (a project the person already
  // set up with tabs stays as they left it). The pane itself stays
  // closed until the person opens it (a project opens with the chat alone).
  useEffect(() => {
    // (A video project left on its empty Preview goes back to Motion too.)
    if (saved && (saved.tab !== 'preview' || (opensOn === 'artifacts' && hasOpenTabs(saved))))
      return
    const t = setTimeout(() => show(opensOn, false), 0)
    return () => clearTimeout(t)
  }, [projectId, opensOn]) // eslint-disable-line react-hooks/exhaustive-deps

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

  return {
    tab: pane.tab,
    show,
    openTools: pane.openTools,
    closeTool,
    codeOpened: pane.codeOpened,
    artifactsOpened: pane.artifactsOpened,
    motionOpened: pane.motionOpened,
    siteClosed: pane.siteClosed,
    closeSite,
    openSite,
    connectorFocus
  }
}
