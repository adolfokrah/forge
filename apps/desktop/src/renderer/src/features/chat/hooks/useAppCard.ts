import { phonePageUrl, useProjectApps } from '@renderer/queries/mobile'
import { previewTabOpen } from '@renderer/queries/preview'
import { showSite } from '@renderer/features/preview/lib/show-site'
import { useUi } from '@renderer/stores/ui'

/** Opening the mobile app's QR code page: its own tab next to a website, else the site's tab. */
export function useAppCard(projectId: string): { open: () => void } {
  const apps = useProjectApps(projectId)
  return {
    open: () => {
      if (!apps?.website) return showSite(projectId)
      void phonePageUrl(projectId)
        .then((url) => previewTabOpen(url, false))
        .then(() => useUi.getState().showTab('preview'))
    }
  }
}
