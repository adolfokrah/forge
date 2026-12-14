import { useEffect, useState } from 'react'
import type { PreviewTab } from '@shared/ipc-types'
import { currentPreviewTabs, onPreviewTabs } from '@renderer/queries/preview'

/** The preview's browser tabs (tab 1 is the site) and which one shows, as main reports. */
export function usePreviewTabs(): { tabs: PreviewTab[]; active: number } {
  const [state, setState] = useState<{ tabs: PreviewTab[]; active: number }>({
    tabs: [],
    active: 0
  })
  useEffect(() => {
    let live = false
    let stopped = false
    const off = onPreviewTabs((s) => {
      live = true
      setState(s)
    })
    // Push events only say the tabs changed. A fresh renderer (a reload, or Preview
    // opened while the site is already running) needs the tabs that are already there.
    try {
      void currentPreviewTabs()
        .then((res) => {
          if (!stopped && !live && res.success) setState(res.data)
        })
        .catch(() => undefined)
    } catch {
      // The preload bridge may not have been rebuilt yet during a development reload.
    }
    return () => {
      stopped = true
      off()
    }
  }, [])
  return state
}
