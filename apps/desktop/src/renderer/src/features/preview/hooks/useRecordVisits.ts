import { useEffect, useRef } from 'react'
import type { PreviewTab } from '@shared/ipc-types'
import { useBrowserHistory } from '@renderer/stores/browser-history'
import { isRecordable } from '../lib/address-history'

/**
 * Adds each page a browser tab finishes loading to the history, once per page and tab. The
 * person's own site (tab 1) isn't history: it is always one click away.
 */
export function useRecordVisits(tabs: PreviewTab[]): void {
  const record = useBrowserHistory((s) => s.record)
  const seen = useRef(new Map<number, string>())
  useEffect(() => {
    for (const tab of tabs) {
      if (tab.site || tab.loading || !isRecordable(tab.url)) continue
      if (seen.current.get(tab.id) === tab.url) continue
      seen.current.set(tab.id, tab.url)
      record(tab.url, tab.title)
    }
  }, [tabs, record])
}
