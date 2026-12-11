import { useEffect, useState } from 'react'
import type { PreviewTab } from '@shared/ipc-types'
import { onPreviewTabs } from '@renderer/queries/preview'

/** The preview's browser tabs (tab 1 is the site) and which one shows, as main reports. */
export function usePreviewTabs(): { tabs: PreviewTab[]; active: number } {
  const [state, setState] = useState<{ tabs: PreviewTab[]; active: number }>({
    tabs: [],
    active: 0
  })
  useEffect(() => onPreviewTabs(setState), [])
  return state
}
