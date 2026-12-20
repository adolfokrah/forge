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
/** How long one publish can take: a second first publish of the same site waits that long at most. */
const PUBLISH_MS = 2 * 60_000

type GateRequest =
  | { op: 'take'; name: string; max: number | null; live: string[]; holder: string }
  | { op: 'settle'; name: string; holder: string }
  | { op: 'drop'; name: string; holder?: string }
  | { op: 'lock'; holder: string }
  | { op: 'unlock'; holder: string }

/** What taking a slot answers: taken, no room on the plan, or this site is being published right now. */
export type SlotAnswer = 'ok' | 'full' | 'busy'

/** One site's slot: when it was taken, and the publish still running for it (null once done). */
interface Slot {
  at: number
  holder: string | null
}

interface Lock {
  holder: string
  until: number
}

export class OwnerGate {
  constructor(private state: DurableObjectState) {}

  /** Slots by site name. A Map: a site may be called "constructor", which every plain object has. */
  private async slots(): Promise<Map<string, Slot>> {
    return new Map((await this.state.storage.get<[string, Slot][]>('slots')) ?? [])
  }

  private async save(slots: Map<string, Slot>): Promise<void> {
    await this.state.storage.put('slots', [...slots])
  }

  async fetch(request: Request): Promise<Response> {
    const body = (await request.json()) as GateRequest
    const storage = this.state.storage
    const now = Date.now()
    switch (body.op) {
      case 'take': {
        const slots = await this.slots()
        // Sites that were live before slots existed count too.
        for (const name of body.live) if (!slots.has(name)) slots.set(name, { at: 0, holder: null })
        // A slot whose site isn't live (the publish failed, or the site was deleted) is free
        // again once no publish can still be running for it.
        for (const [name, slot] of slots)
          if (!body.live.includes(name) && slot.at < now - SLOT_HOLD_MS) slots.delete(name)
        const mine = slots.get(body.name)
        let answer: SlotAnswer = 'ok'
        // Two first publishes of one site at once would share its slot and its name: when one
        // failed, its cleanup would free both under the other. Only one runs at a time.
        if (mine?.holder && mine.holder !== body.holder && mine.at > now - PUBLISH_MS)
          answer = 'busy'
        else if (!mine && body.max !== null && slots.size >= body.max) answer = 'full'
        if (answer === 'ok') slots.set(body.name, { at: now, holder: body.holder })
        await this.save(slots)
        return Response.json(answer)
      }
      case 'settle': {
        // The site is live: its slot stays, with no publish running.
        const slots = await this.slots()
        const slot = slots.get(body.name)
        if (slot?.holder === body.holder) {
          slots.set(body.name, { ...slot, holder: null })
          await this.save(slots)
        }
        return Response.json(true)
      }
      case 'drop': {
        // With a holder: only that publish's own hold (it failed). Without: the site is gone.
        const slots = await this.slots()
        const slot = slots.get(body.name)
        if (slot && (body.holder === undefined || slot.holder === body.holder)) {
          slots.delete(body.name)
          await this.save(slots)
        }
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

async function gate<T = boolean>(env: OwnersEnv, owner: number, body: GateRequest): Promise<T> {
  const stub = env.OWNERS.get(env.OWNERS.idFromName(String(owner)))
  const res = await stub.fetch('https://owners.forge/', {
    method: 'POST',
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`Owner gate ${body.op} failed (${res.status}).`)
  return (await res.json()) as T
}

/**
 * Takes a slot for a new site, for the publish `holder` names. `live` is the owner's sites
 * as KV lists them; `max` is how many the plan allows (null: no limit).
 */
export const takeSlot = (
  env: OwnersEnv,
  owner: number,
  name: string,
  max: number | null,
  live: string[],
  holder: string
): Promise<SlotAnswer> => gate<SlotAnswer>(env, owner, { op: 'take', name, max, live, holder })

/** The publish went live: its site keeps the slot. */
export const settleSlot = async (
  env: OwnersEnv,
  owner: number,
  name: string,
  holder: string
): Promise<void> => {
  await gate(env, owner, { op: 'settle', name, holder })
}

/** Gives a slot back: this publish failed (`holder`), or the site was deleted (no holder). */
export const dropSlot = async (
  env: OwnersEnv,
  owner: number,
  name: string,
  holder?: string
): Promise<void> => {
  await gate(env, owner, { op: 'drop', name, holder })
}

const BUSY = 'Another change to your sites is still being saved. Try again in a moment.'
/** A waiting change asks again after this long (doubling up to the most), until it gives up. */
const RETRY_MS = 100
const RETRY_MOST_MS = 2_000
const WAIT_MS = LOCK_MS + 5_000

/**
 * Runs one change at a time per owner, so a second one can't save over what the first wrote.
 * A second change that arrives meanwhile is refused; with `wait`, it waits its turn instead
 * (a publish that is already live must still save its record).
 */
export async function withOwnerLock<T>(
  env: OwnersEnv,
  owner: number,
  run: () => Promise<T>,
  { wait = false }: { wait?: boolean } = {}
): Promise<T> {
  const holder = crypto.randomUUID()
  const give = Date.now() + (wait ? WAIT_MS : 0)
  for (let pause = RETRY_MS; !(await gate(env, owner, { op: 'lock', holder }));) {
    if (Date.now() >= give) throw new HttpError(409, BUSY, 'busy')
    await new Promise((r) => setTimeout(r, pause))
    pause = Math.min(pause * 2, RETRY_MOST_MS)
  }
  try {
    return await run()
  } finally {
    await gate(env, owner, { op: 'unlock', holder }).catch(() => undefined)
  }
}
