import { useEffect, useRef, useState } from 'react'

/** Calls `go` once the browser is idle (or soon after, where it can't say). */
function whenIdle(go: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = requestIdleCallback(go, { timeout: 2000 })
    return () => cancelIdleCallback(id)
  }
  const id = setTimeout(go, 200)
  return () => clearTimeout(id)
}

/**
 * True once the page has finished loading, the browser is idle and the element is within
 * `margin` of the screen: the moment to load something heavy without slowing the page.
 */
export function useWhenNear<T extends HTMLElement>(
  margin = '400px'
): { ref: React.RefObject<T | null>; ready: boolean } {
  const ref = useRef<T>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || ready) return
    let stopIdle = (): void => {}
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        stopIdle = whenIdle(() => setReady(true))
      },
      { rootMargin: margin }
    )
    const watch = (): void => io.observe(el)
    if (document.readyState === 'complete') watch()
    else addEventListener('load', watch, { once: true })
    return () => {
      removeEventListener('load', watch)
      io.disconnect()
      stopIdle()
    }
  }, [margin, ready])

  return { ref, ready }
}
