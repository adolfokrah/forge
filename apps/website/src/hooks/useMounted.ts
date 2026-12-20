import { useEffect, useState } from 'react'

/**
 * False in the static page, true once React runs in the browser. Lets a part skip heavy
 * content (photos, fonts) in the page's first load and draw it when its island starts.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
