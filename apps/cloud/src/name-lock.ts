// Who holds each site name, kept by a Durable Object per name. KV has no compare-and-set and
// its reads can be up to a minute old, so two first publishes of the same new name could
// both see it free. A Durable Object handles one request at a time with storage that is
// always current, so only one of them can take it.
//
// A hold is either for a publish in progress (it lapses after a while, in case that publish
// never finishes) or for good, once the site is live; deleting the site frees it.

const PUBLISH_HOLD_MS = 10 * 60_000

interface Hold {
  owner: number
  /** When a publish-in-progress hold lapses; null once the site is live. */
  until: number | null
}

export type NameOp = 'reserve' | 'commit' | 'release' | 'free'

export class NameLock {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const { op, owner } = (await request.json()) as { op: NameOp; owner: number }
    const storage = this.state.storage
    const hold = await storage.get<Hold>('hold')
    const now = Date.now()
    const mine = hold?.owner === owner
    const open = !hold || mine || (hold.until !== null && hold.until < now)
    switch (op) {
      case 'reserve':
        // Taking a name this owner already holds for good keeps it held for good.
        if (!open) return Response.json(false)
        if (!(mine && hold?.until === null))
          await storage.put('hold', { owner, until: now + PUBLISH_HOLD_MS })
        return Response.json(true)
      case 'commit':
        if (!open) return Response.json(false)
        await storage.put('hold', { owner, until: null })
        return Response.json(true)
      case 'release':
        // A publish that failed: drop its hold, never a live site's.
        if (mine && hold?.until !== null) await storage.delete('hold')
        return Response.json(true)
      case 'free':
        if (mine) await storage.delete('hold')
        return Response.json(true)
      default:
        return Response.json(false, { status: 400 })
    }
  }
}

export async function nameOp(
  names: DurableObjectNamespace,
  name: string,
  op: NameOp,
  owner: number
): Promise<boolean> {
  const stub = names.get(names.idFromName(name))
  const res = await stub.fetch('https://names.forge/', {
    method: 'POST',
    body: JSON.stringify({ op, owner })
  })
  if (!res.ok) throw new Error(`Name lock ${op} failed (${res.status}).`)
  return (await res.json()) === true
}
