import { useEffect } from 'react'
import { previewTabOpen } from '@renderer/queries/preview'

/** Projects whose phone tab was opened this session (closing it keeps it closed). */
const opened = new Set<string>()

/**
 * A project with a website and a mobile app: the mobile app's QR code page opens in a tab of
 * its own beside the website's, once (the [app] card or "+" brings it back after closing).
 */
export function usePhoneTab(projectId: string, page: string | null, siteUp: boolean): void {
  useEffect(() => {
    if (!page || !siteUp || opened.has(projectId)) return
    opened.add(projectId)
    void previewTabOpen(page, true)
  }, [projectId, page, siteUp])
}
