// What one owner holds, kept by a Durable Object per owner. KV can't decide these: its lists
// can be a minute old, and two requests at once read the same thing. A Durable Object
// handles one request at a time with storage that is always current, so it keeps:
//  - the owner's site slots: a new site takes one here first, so two first publishes at
//    once can't both fit under the free plan's limit;
//  - a short lock for changes that read a record, change it and save it (a site's domains).

import { HttpError } from './cf'

/** A slot taken for a publish that never finished (or a site that is gone) lapses after this. */
const SLOT_HOLD_MS = 15 * 60_000
/** A lock nobody released (the request died) lapses after this. */
const LOCK_MS = 60_000

type GateRequest =
  | { op: 'take'; name: string; max: number | null; live: string[] }
  | { op: 'drop'; name: string }
  | { op: 'lock'; holder: string }
  | { op: 'unlock'; holder: string }

interface Lock {
  holder: string
  until: number
}

export class OwnerGate {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const body = (await request.json()) as GateRequest
    const storage = this.state.storage
    const now = Date.now()
    switch (body.op) {
      case 'take': {
        // Site name → when its slot was taken (0 for a site that was live before slots).
        const sites = (await storage.get<Record<string, number>>('sites')) ?? {}
        for (const name of body.live) sites[name] ??= 0
        // A slot whose site isn't live (the publish failed, or the site was deleted) is free
        // again once no publish can still be running for it.
        for (const [name, at] of Object.entries(sites))
          if (!body.live.includes(name) && at < now - SLOT_HOLD_MS) delete sites[name]
        const fits = body.name in sites || body.max === null || Object.keys(sites).length < body.max
        if (fits) sites[body.name] ??= now
        await storage.put('sites', sites)
        return Response.json(fits)
      }
      case 'drop': {
        const sites = (await storage.get<Record<string, number>>('sites')) ?? {}
        delete sites[body.name]
        await storage.put('sites', sites)
        return Response.json(true)
      }
      case 'lock': {
        const lock = await storage.get<Lock>('lock')
        if (lock && lock.holder !== body.holder && lock.until > now) return Response.json(false)
        await storage.put('lock', { holder: body.holder, until: now + LOCK_MS })
        return Response.json(true)
      }
      case 'unlock': {
        const lock = await storage.get<Lock>('lock')
        if (lock?.holder === body.holder) await storage.delete('lock')
        return Response.json(true)
      }
      default:
        return Response.json(false, { status: 400 })
    }
  }
}

export interface OwnersEnv {
  OWNERS: DurableObjectNamespace
}

async function gate(env: OwnersEnv, owner: number, body: GateRequest): Promise<boolean> {
  const stub = env.OWNERS.get(env.OWNERS.idFromName(String(owner)))
  const res = await stub.fetch('https://owners.forge/', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`Owner gate ${body.op} failed (${res.status}).`)
  return (await res.json()) === true
}

/**
 * Takes a slot for a new site. `live` is the owner's sites as KV lists them; `max` is how
 * many the plan allows (null: no limit). False when the plan has no room left.
 */
export const takeSlot = (
  env: OwnersEnv,
  owner: number,
  name: string,
  max: number | null,
  live: string[]
): Promise<boolean> => gate(env, owner, { op: 'take', name, max, live })

/** Gives a slot back: the publish failed, or the site was deleted. */
export const dropSlot = async (env: OwnersEnv, owner: number, name: string): Promise<void> => {
  await gate(env, owner, { op: 'drop', name })
}

/**
 * Runs one change at a time per owner. A second change that arrives while the first is
 * still running is refused, so it can't save over what the first one wrote.
 */
export async function withOwnerLock<T>(
  env: OwnersEnv,
  owner: number,
  run: () => Promise<T>
): Promise<T> {
  const holder = crypto.randomUUID()
  if (!(await gate(env, owner, { op: 'lock', holder })))
    throw new HttpError(
      409,
      'Another change to your sites is still being saved. Try again in a moment.',
      'busy'
    )
  try {
    return await run()
  } finally {
    await gate(env, owner, { op: 'unlock', holder }).catch(() => undefined)
  }
}
