import { useEffect, useState } from 'react'
import { onPreviewOutside } from '@renderer/queries/preview'

/**
 * The other website the preview is on (a checkout's payment page), or null while it shows
 * the site. A reload (back to the site's home) clears it at once.
 */
export function usePreviewOutside(reloadKey: number): string | null {
  const [outside, setOutside] = useState<{ url: string; key: number } | null>(null)
  useEffect(
    () => onPreviewOutside(({ url }) => setOutside(url ? { url, key: reloadKey } : null)),
    [reloadKey]
  )
  return outside && outside.key === reloadKey ? outside.url : null
}
