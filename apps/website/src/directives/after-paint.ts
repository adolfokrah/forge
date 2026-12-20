import type { ClientDirective } from 'astro'

/**
 * client:afterpaint — starts an island once the page has painted its first screen and
 * the browser is idle. Like client:idle, but its code is never fetched before the
 * first paint, so phones show the hero text without waiting on React.
 */
const afterPaint: ClientDirective = (load) => {
  let started = false
  const start = (): void => {
    if (started) return
    started = true
    const run = async (): Promise<void> => {
      const hydrate = await load()
      await hydrate()
    }
    if ('requestIdleCallback' in window) requestIdleCallback(() => void run(), { timeout: 1500 })
    else setTimeout(() => void run(), 200)
  }

  // The first paint already happened (the island script ran late): start now.
  if (performance.getEntriesByName('first-contentful-paint').length > 0) return start()
  try {
    const po = new PerformanceObserver(() => {
      po.disconnect()
      start()
    })
    po.observe({ type: 'paint', buffered: true })
  } catch {
    // No paint timing in this browser: fall back to after the page has loaded.
  }
  if (document.readyState === 'complete') setTimeout(start, 500)
  else addEventListener('load', () => setTimeout(start, 500), { once: true })
}

export default afterPaint
