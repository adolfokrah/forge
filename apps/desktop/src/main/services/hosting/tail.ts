import type { TailState } from '@shared/models'
import { emit } from '../../lib/events'
import { cloud } from './cloud-client'
import { publishedSite } from './site-record'
import { parseTailMessage } from './tail-format'

// Live logs of a published site. Forge Cloud opens a tail session on the site's Worker and
// hands back its websocket address; the app connects to it straight and shows each
// request, console line and error as it happens. Sessions expire on their own, so a
// closed connection is opened again while the Logs panel still wants it.

interface Tail {
  name: string
  id: string | null
  ws: WebSocket | null
  stopped: boolean
  /** Closes in a row without a successful open; the tail gives up after a few. */
  drops: number
}

interface Session {
  id: string
  url: string
  expiresAt: string
}

const MAX_DROPS = 5
const RETRY_MS = 1000

const tails = new Map<string, Tail>()

const status = (projectId: string, s: TailState): void =>
  emit('hosting:tail', { projectId, status: s })

const sessionPath = (name: string, id?: string): string =>
  `/v1/sites/${encodeURIComponent(name)}/tail${id ? `/${encodeURIComponent(id)}` : ''}`

/** Starts showing the project's live site log; nothing changes if it is already on. */
export async function startTail(projectId: string): Promise<void> {
  if (tails.has(projectId)) return
  const site = publishedSite(projectId)
  if (!site) throw new Error('Publish the site first to see its live log.')
  const tail: Tail = { name: site.name, id: null, ws: null, stopped: false, drops: 0 }
  tails.set(projectId, tail)
  await connect(projectId, tail)
}

/** Stops the project's live site log. */
export async function stopTail(projectId: string): Promise<void> {
  const tail = tails.get(projectId)
  if (!tail) return
  tail.stopped = true
  tails.delete(projectId)
  tail.ws?.close()
  if (tail.id) await closeSession(tail.name, tail.id)
  status(projectId, { state: 'off' })
}

async function connect(projectId: string, tail: Tail): Promise<void> {
  status(projectId, { state: 'connecting' })
  let session: Session
  try {
    session = await cloud<Session>(sessionPath(tail.name), { method: 'POST' })
  } catch (e) {
    tails.delete(projectId)
    status(projectId, { state: 'error', message: (e as Error).message })
    return
  }
  if (tail.stopped) return closeSession(tail.name, session.id)
  tail.id = session.id
  const ws = new WebSocket(session.url, 'trace-v1')
  tail.ws = ws
  ws.onopen = () => {
    // The session sends nothing until it is told what to send: everything.
    ws.send(JSON.stringify({ filters: [] }))
    tail.drops = 0
    status(projectId, { state: 'on' })
  }
  ws.onmessage = (m) => void deliver(projectId, m.data)
  ws.onclose = () => {
    tail.ws = null
    const id = tail.id
    tail.id = null
    if (id) void closeSession(tail.name, id)
    if (tail.stopped) return
    if (++tail.drops > MAX_DROPS) {
      tails.delete(projectId)
      status(projectId, {
        state: 'error',
        message: 'The live log connection keeps dropping. Open the tab again to try once more.'
      })
      return
    }
    setTimeout(() => void connect(projectId, tail), RETRY_MS)
  }
}

async function deliver(projectId: string, data: unknown): Promise<void> {
  const text =
    typeof data === 'string'
      ? data
      : data instanceof Blob
        ? await data.text()
        : data instanceof ArrayBuffer
          ? new TextDecoder().decode(data)
          : ''
  for (const line of parseTailMessage(text)) emit('hosting:site-log', { projectId, line })
}

/** Tells Forge Cloud the session is done with (it would expire by itself anyway). */
async function closeSession(name: string, id: string): Promise<void> {
  await cloud(sessionPath(name, id), { method: 'DELETE' }).catch(() => undefined)
}
