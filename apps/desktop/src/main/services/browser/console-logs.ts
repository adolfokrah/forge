import type { WebContents } from 'electron'

// Errors and warnings the preview printed, kept per site until the AI reads them.

/** Messages kept per site origin, newest last (at most 50). */
export const consoleLogs = new Map<string, string[]>()
const watching = new WeakSet<WebContents>()

/** Starts keeping the preview's errors and warnings (once per window). */
export function watchConsole(contents: WebContents): void {
  if (watching.has(contents)) return
  watching.add(contents)
  contents.on('console-message', (e) => {
    const origin = e.frame?.url ? new URL(e.frame.url).origin : null
    if (!origin || !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return
    if (e.level !== 'error' && e.level !== 'warning') return
    // Some dev servers echo browser errors back as "[Server] …" lines, forever; skip echoes.
    if (e.message.includes('[Server]')) return
    const list = consoleLogs.get(origin) ?? []
    list.push(`${e.level === 'error' ? 'Error' : 'Warning'}: ${e.message.slice(0, 500)}`)
    consoleLogs.set(origin, list.slice(-50))
  })
}
