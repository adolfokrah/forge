// Publishing and unpublishing a site: the steps that talk to Cloudflare, KV and
// the plan checks, in the order a publish runs them.

import { LIMITS, gzipSize, planFor } from './billing'
import { cf, HttpError } from './cf'
import type { z } from 'zod'
import { FORGE_ENTRY, type FinishRequest, type Manifest } from './deploy-request'
import { liveHosts, pairRedirects, removeDomain, removeSiteDomains } from './domains'
import type { Env, User } from './env'
import { siteSalt } from './hash'
import { holdNewSite, notePeakSites } from './limits'
import { dropSlot, settleSlot, withOwnerLock } from './owner-gate'
import { checkName, workerName } from './names'
import { ensureSiteRoute, ownSuffixes, removeSiteRoute, siteHost } from './site-address'
import { envRecord } from './site-env'
import { OBSERVABILITY } from './site-logs'
import {
  commitName,
  freeName,
  getSite,
  isBillable,
  ownerKey,
  putSite,
  releaseName,
  reserveName,
  siteKey,
  type SiteRecord
} from './sites'
import {
  dropScriptUse,
  endScriptUse,
  monthOf,
  monthRange,
  openScriptUse,
  pausedOwner,
  recordScriptUse
} from './usage'
import { notePro } from './usage/pro-months'
import {
  PRIMARY_HOST_BINDING,
  staticModule,
  VISITS_BINDING,
  VISITS_DATASET,
  visitTag,
  wrapperModule
} from './visits'

type Worker = FinishRequest['worker']

/**
 * The name must be free and valid, or already this person's site. The owner of an existing
 * site can always update it, even under a name now reserved (Forge's own website).
 */
export async function claimable(env: Env, name: string, user: User): Promise<SiteRecord | null> {
  const site = await getSite(env, name)
  if (site && site.owner === user.id) return site
  const problem = checkName(name)
  if (problem) throw new HttpError(400, problem)
  if (site) throw new HttpError(409, `${name} is already taken. Try another name.`)
  return site
}

/** Step 1: registers the file list; Cloudflare says which files it still needs. */
export async function startUpload(
  env: Env,
  name: string,
  manifest: z.infer<typeof Manifest>
): Promise<{ jwt: string; buckets: string[][] }> {
  const session = await cf<{ jwt: string; buckets: string[][] }>(
    env,
    `/workers/scripts/${workerName(name)}/assets-upload-session`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manifest })
    }
  )
  return session
}

/** Checks the server code's size against the plan; returns its compressed size (0 without). */
export async function checkServerCode(env: Env, user: User, worker: Worker): Promise<number> {
  // Server code over the free plan's limit needs Pro (static files don't count).
  let serverBytes = 0
  if (worker) {
    const size = (serverBytes = await gzipSize(
      worker.modules.map((m) =>
        m.type === 'wasm' ? Uint8Array.from(atob(m.content), (ch) => ch.charCodeAt(0)) : m.content
      )
    ))
    const { plan } = await planFor(env, user, true)
    const limit = LIMITS[plan].serverBytes
    const mb = (n: number): string => (n / 1024 / 1024).toFixed(1)
    if (size > limit)
      throw new HttpError(
        402,
        plan === 'free'
          ? `This site's server code is ${mb(size)} MB. The free plan hosts up to ${mb(limit)} MB. Upgrade to Forge Pro to publish it.`
          : `This site's server code is ${mb(size)} MB, over the ${mb(limit)} MB limit. Ask the AI to make the server code smaller.`,
        plan === 'free' ? 'upgrade' : 'too-big'
      )
  }
  return serverBytes
}

/** Refuses a publish while the site or its owner is paused this month. */
export async function checkPaused(
  env: Env,
  user: User,
  name: string,
  existing: SiteRecord | null,
  worker: Worker
): Promise<void> {
  // A paused site stays paused when published again, until the pause is lifted. Once an
  // owner is over the free allowance or their spending limit, no site of theirs gets
  // server code back this month, whatever its name (deleting and publishing again included).
  const month = monthOf(new Date())
  const sitePaused = existing?.paused === month ? existing.pausedFor : undefined
  const ownerPaused = worker ? await pausedOwner(env, user.id, month) : null
  const pausedFor = sitePaused ?? ownerPaused ?? undefined
  if (pausedFor) {
    const until = monthRange(month).end.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC'
    })
    if (pausedFor === 'cap')
      throw new HttpError(
        402,
        `${name} is paused because your sites reached your monthly spending limit. Raise or remove the limit in Hosting & billing → Usage to bring it back, or wait until ${until}.`,
        'cap'
      )
    if ((await planFor(env, user, true)).plan === 'free')
      throw new HttpError(
        402,
        `Your sites used this month's free server allowance, so ${name} is paused until ${until}. Upgrade to Forge Pro to bring it back now.`,
        'upgrade'
      )
  }
}

/** The script upload: metadata, the site's own modules and Forge's entry module. */
export async function uploadForm(
  env: Env,
  user: User,
  name: string,
  script: string,
  body: { data: FinishRequest },
  existing: SiteRecord | null
): Promise<FormData> {
  const { worker, secrets, bindings } = body.data
  // The site's one public address: its own domain once live, else its forge-app.site
  // address; every other Forge hostname for it forwards there.
  const live = existing ? await liveHosts(env, existing) : new Set<string>()
  const own = existing?.domains ?? []
  const home = own.find((h) => live.has(h)) ?? siteHost(name, env)
  // Each own domain forwards only to the other half of its pair, when that one is live.
  const redirects = existing?.forwardPairs === false ? {} : pairRedirects(own, live)
  const MIME = {
    esm: 'application/javascript+module',
    wasm: 'application/wasm',
    text: 'text/plain',
    json: 'application/json'
  }
  const form = new FormData()
  form.append(
    'metadata',
    JSON.stringify({
      // forge-entry.js counts page views, then runs the site's own code (or serves its files).
      main_module: FORGE_ENTRY,
      compatibility_date: worker?.compatibilityDate ?? '2026-11-01',
      compatibility_flags: [...new Set(worker?.compatibilityFlags ?? [])],
      // Keep the site's logs for a few days (the Logs panel's history).
      observability: OBSERVABILITY,
      assets: {
        jwt: body.data.jwt,
        config: worker
          ? { html_handling: 'auto-trailing-slash', ...(body.data.assetsConfig ?? {}) }
          : {
              html_handling: 'auto-trailing-slash',
              not_found_handling: body.data.spa ? 'single-page-application' : '404-page',
              // Pages pass through the counter; bundled files under /assets don't.
              run_worker_first: ['/*', '!/assets/*']
            }
      },
      bindings: [
        { type: 'assets', name: bindings.assets ?? 'ASSETS' },
        { type: 'analytics_engine', name: VISITS_BINDING, dataset: VISITS_DATASET },
        ...(bindings.images ? [{ type: 'images', name: bindings.images }] : []),
        // A link back to this same site only (Next.js uses it for caching).
        ...bindings.self.map((n) => ({ type: 'service', name: n, service: script })),
        ...Object.entries(bindings.vars).map(([n, text]) => ({
          type: 'plain_text',
          name: n,
          text
        })),
        ...Object.entries(secrets).map(([n, text]) => ({ type: 'secret_text', name: n, text })),
        ...(home ? [{ type: 'plain_text', name: PRIMARY_HOST_BINDING, text: home }] : []),
        // Per-site salt for anonymous daily visitor ids (see visits.ts).
        { type: 'secret_text', name: 'FORGE_VISIT_SALT', text: await siteSalt(env, name) }
      ],
      tags: [`owner-${user.id}`]
    })
  )
  if (worker)
    for (const m of worker.modules) {
      const bytes =
        m.type === 'wasm' ? Uint8Array.from(atob(m.content), (ch) => ch.charCodeAt(0)) : m.content
      form.append(m.name, new File([bytes], m.name, { type: MIME[m.type] }))
    }
  const tag = await visitTag(env.VISIT_SALT, name)
  form.append(
    FORGE_ENTRY,
    new File(
      [
        worker
          ? wrapperModule(worker.mainModule, name, tag, ownSuffixes(env), redirects)
          : staticModule(name, tag, ownSuffixes(env), redirects)
      ],
      FORGE_ENTRY,
      {
        type: 'application/javascript+module'
      }
    )
  )
  return form
}

/** Holds the name, uploads the script and puts it live; undoes this publish's holds on failure. */
export async function goLive(
  env: Env,
  user: User,
  name: string,
  script: string,
  existing: SiteRecord | null,
  worker: Worker,
  form: FormData
): Promise<void> {
  // A new site takes one of the owner's slots first, so publishes sent at once can't all
  // fit under the plan's limit. The slot is this publish's own: a second first publish of
  // the same site is refused meanwhile, so one failing can't free what the other holds.
  const holder = crypto.randomUUID()
  if (!existing)
    await holdNewSite(env, user.id, name, (await planFor(env, user, true)).plan, holder)
  // A new name: hold it while the upload runs, so two first publishes can't both take it.
  if (!existing && !(await reserveName(env, name, user.id))) {
    await dropSlot(env, user.id, name, holder)
    throw new HttpError(409, `${name} is being taken by someone else right now. Try another name.`)
  }
  // Before uploading, so usage is counted even if the owner deletes the site later; a site
  // that already ran server code counts from when it went live (or the 1st).
  const wasRunning = worker ? await openScriptUse(env, user.id, script) : null
  if (worker)
    await recordScriptUse(
      env,
      user.id,
      script,
      new Date(),
      existing && isBillable(existing) ? existing.createdAt : undefined
    )
  try {
    await cf(env, `/workers/scripts/${script}`, { method: 'PUT', body: form })
    await cf(env, `/workers/scripts/${script}/subdomain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, previews_enabled: false })
    })
    if (!(await commitName(env, name, user.id)))
      throw new HttpError(409, `${name} was taken by someone else meanwhile. Try another name.`)
  } catch (e) {
    // Nothing went live: this publish ran nothing and holds nothing.
    if (worker && !wasRunning) {
      const opened = await openScriptUse(env, user.id, script)
      if (opened) await dropScriptUse(env, user.id, script, opened)
    }
    if (!existing) {
      await releaseName(env, name, user.id)
      await dropSlot(env, user.id, name, holder)
    }
    throw e
  }
  // Live: the slot is the site's from here on. (If this fails the publish still stands.)
  if (!existing) await settleSlot(env, user.id, name, holder).catch(() => undefined)
}

/**
 * The site's <name>.forge-app.site address: its route, kept from an earlier publish or
 * made now. A failure here isn't a failed publish (the workers.dev address still works);
 * the next publish tries again.
 */
export async function siteAddress(
  env: Env,
  name: string,
  existing: SiteRecord | null
): Promise<string | undefined> {
  if (existing?.routeId) return existing.routeId
  try {
    return (await ensureSiteRoute(env, name)) ?? undefined
  } catch (e) {
    console.log(`route for ${name}:`, (e as Error).message)
    return undefined
  }
}

/** Saves the published site's record and the owner's index of it. */
export async function saveSite(
  env: Env,
  user: User,
  name: string,
  existing: SiteRecord | null,
  body: { data: FinishRequest },
  serverBytes: number,
  routeId?: string
): Promise<SiteRecord> {
  const now = new Date().toISOString()
  const siteEnv = await envRecord(body.data.secrets, body.data.bindings.vars)
  // A domain connected or removed while this publish ran is on the record by now: read it
  // and save under the lock domain changes take, so neither writes over the other. The
  // site is already live, so this waits for its turn rather than give up.
  const record = await withOwnerLock(
    env,
    user.id,
    async () => {
      const latest = await getSite(env, name)
      const domains = (latest?.owner === user.id ? latest.domains : undefined) ?? existing?.domains
      const next: SiteRecord = {
        name,
        owner: user.id,
        ownerLogin: user.login,
        projectId: body.data.projectId ?? existing?.projectId ?? null,
        serverBytes,
        domains: domains ?? [],
        ...(existing?.forwardPairs === false ? { forwardPairs: false } : {}),
        visitTagSince: existing?.visitTagSince ?? now,
        env: siteEnv,
        ...(routeId ? { routeId } : {}),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now
      }
      await putSite(env, next)
      return next
    },
    { wait: true }
  )
  await env.SITES.put(ownerKey(user.id, name), '1')
  // Pro's extra sites are billed on the month's highest count.
  if (!existing) await notePeakSites(env, user.id)
  // A new site or server code can end up on the bill for this month. The daily job only
  // sees what is still there when it runs, so remember now that they were on Pro (the
  // plan was asked afresh a moment ago, so this reads the saved answer).
  if ((!existing || serverBytes > 0) && (await planFor(env, user)).plan === 'pro')
    await notePro(env, user.id, monthOf(new Date()))
  return record
}

/** Takes a site offline and frees its name; its usage this month stays with its owner. */
export async function removeSite(
  env: Env,
  user: User,
  name: string,
  site: SiteRecord
): Promise<void> {
  for (const host of site.domains ?? []) await removeDomain(env, host, user.id, name)
  await removeSiteDomains(env, name, user.id)
  await cf(env, `/workers/scripts/${workerName(name)}?force=true`, { method: 'DELETE' }).catch(
    (e) => {
      if (!/not found|10007/i.test(String(e))) throw e
    }
  )
  if (site.routeId) await removeSiteRoute(env, site.routeId)
  await env.SITES.delete(siteKey(name))
  await env.SITES.delete(ownerKey(user.id, name))
  // Its usage stays theirs up to now, even if someone else takes the name later this month.
  await endScriptUse(
    env,
    user.id,
    workerName(name),
    new Date(),
    isBillable(site) ? site.createdAt : undefined
  )
  await freeName(env, name, user.id)
  await dropSlot(env, user.id, name)
}
