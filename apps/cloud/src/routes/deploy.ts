// Publishing a site, in two steps: register the files, then (after the app uploaded them
// straight to Cloudflare) put the site live.

import { z } from 'zod'
import { planFor } from '../billing'
import { CF, HttpError } from '../cf'
import { checkReservedNames, FinishBody, Manifest } from '../deploy-request'
import { entryModule } from '../entry-module'
import type { App } from '../env'
import { checkNewSite } from '../limits'
import { siteUrl, workerName } from '../names'
import {
  checkPaused,
  checkServerCode,
  claimable,
  goLive,
  saveSite,
  siteAddress,
  startUpload,
  uploadForm
} from '../publish'

/** Registers the two publish steps (signed in). */
export function deployRoutes(app: App): void {
  /** Step 1: register the file list; Cloudflare says which files it still needs. */
  app.post('/v1/sites/:name/deploy/start', async (c) => {
    const name = c.req.param('name')
    const user = c.get('user')
    // A new site has to fit the plan; publishing an existing one again always works.
    if (!(await claimable(c.env, name, user)))
      await checkNewSite(c.env, user.id, (await planFor(c.env, user, true)).plan)
    const body = z.object({ manifest: Manifest }).safeParse(await c.req.json().catch(() => null))
    if (!body.success) throw new HttpError(400, body.error.issues[0]?.message ?? 'Bad file list.')
    const session = await startUpload(c.env, name, body.data.manifest)
    return c.json({
      jwt: session.jwt,
      buckets: session.buckets ?? [],
      // Files go straight here with the upload token; no account key involved.
      uploadUrl: `${CF}/accounts/${c.env.ACCOUNT_ID}/workers/assets/upload?base64=true`
    })
  })

  /** Step 2 (after the app uploaded the files): put the site live. */
  app.post('/v1/sites/:name/deploy/finish', async (c) => {
    const user = c.get('user')
    const name = c.req.param('name')
    const existing = await claimable(c.env, name, user)
    const body = FinishBody.safeParse(await c.req.json().catch(() => null))
    if (!body.success)
      throw new HttpError(400, body.error.issues[0]?.message ?? 'Bad publish request.')
    const { worker, secrets, bindings } = body.data
    const script = workerName(name)
    checkReservedNames(worker, bindings, secrets)
    if (worker) worker.mainModule = entryModule(worker)

    const serverBytes = await checkServerCode(c.env, user, worker)
    await checkPaused(c.env, user, name, existing, worker)
    const form = await uploadForm(c.env, user, name, script, body, existing)
    await goLive(c.env, user, name, script, existing, worker, form)
    const routeId = await siteAddress(c.env, name, existing)

    const record = await saveSite(c.env, user, name, existing, body, serverBytes, routeId)
    return c.json({ ...record, url: siteUrl(name, c.env) })
  })
}
