// Live logs: the app asks for a tail session on one of the caller's sites and connects
// to the address itself; Forge Cloud never relays the log lines.

import { z } from 'zod'
import { HttpError } from '../cf'
import type { App } from '../env'
import { workerName } from '../names'
import { startTail, stopTail } from '../tail'
import { ownedSite } from './owned-site'

const TailId = z.string().regex(/^[\w-]{1,64}$/)

/** Registers the tail routes (signed in). */
export function tailRoutes(app: App): void {
  app.post('/v1/sites/:name/tail', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    return c.json(await startTail(c.env, workerName(site.name)))
  })

  app.delete('/v1/sites/:name/tail/:id', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    const id = TailId.safeParse(c.req.param('id'))
    if (!id.success) throw new HttpError(400, 'Unknown log session.')
    await stopTail(c.env, workerName(site.name), id.data)
    return c.json({ ok: true })
  })
}
