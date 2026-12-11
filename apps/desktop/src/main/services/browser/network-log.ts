import type { WebContents } from 'electron'
import { cdp } from './input'

// The requests each preview tab made (address, method, status), through the DevTools
// protocol Forge already speaks to the tab. Kept per tab, newest last, at most 100.

interface Request {
  method: string
  url: string
  type: string
  status: number | null
  failed: string | null
}

const logs = new WeakMap<WebContents, Map<string, Request>>()

/** Starts keeping a tab's requests (once per tab). */
export async function watchNetwork(contents: WebContents): Promise<void> {
  if (logs.has(contents)) return
  const list = new Map<string, Request>()
  logs.set(contents, list)
  contents.debugger.on('message', (_e, method, params) => {
    const p = params as {
      requestId: string
      type?: string
      request?: { method: string; url: string }
      response?: { status: number }
      errorText?: string
    }
    if (method === 'Network.requestWillBeSent' && p.request) {
      list.set(p.requestId, {
        method: p.request.method,
        url: p.request.url.slice(0, 300),
        type: p.type ?? '',
        status: null,
        failed: null
      })
      while (list.size > 100) list.delete(list.keys().next().value as string)
    } else if (method === 'Network.responseReceived' && p.response) {
      const r = list.get(p.requestId)
      if (r) r.status = p.response.status
    } else if (method === 'Network.loadingFailed') {
      const r = list.get(p.requestId)
      if (r) r.failed = p.errorText ?? 'failed'
    }
  })
  await cdp(contents, 'Network.enable', {}).catch(() => undefined)
}

/** A tab's requests since it was first watched, as lines for the AI. */
export function networkLines(contents: WebContents): string[] {
  return [...(logs.get(contents)?.values() ?? [])]
    .filter((r) => !r.url.startsWith('data:'))
    .map(
      (r) =>
        `${r.method} ${r.url} → ${r.failed ? `failed (${r.failed})` : (r.status ?? 'pending')}${r.type ? ` [${r.type}]` : ''}`
    )
}
