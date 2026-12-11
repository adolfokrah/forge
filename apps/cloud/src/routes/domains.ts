// Customer domains (Pro): connecting, checking and removing a site's own domains.

import { z } from 'zod'
import { LIMITS, planFor } from '../billing'
import { HttpError } from '../cf'
import {
  checkHostname,
  claimDomain,
  domainsReady,
  domainStatus,
  MAX_DOMAINS_PER_SITE,
  removeDomain,
  verifyDomain
} from '../domains'
import type { App, Env, User } from '../env'
import { domainCount } from '../limits'
import { getSite, putSite, type SiteRecord } from '../sites'

/** The site, if it exists and belongs to the caller. */
async function ownedSite(
  c: { env: Env; get: (k: 'user') => User },
  name: string
): Promise<SiteRecord> {
  const site = await getSite(c.env, name)
  if (!site) throw new HttpError(404, 'Publish the site first, then connect your domain.')
  if (site.owner !== c.get('user').id)
    throw new HttpError(403, 'That site belongs to someone else.')
  return site
}

/** Registers the customer domain routes (signed in). */
export function domainRoutes(app: App): void {
  app.get('/v1/sites/:name/domains', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    const { plan } = await planFor(c.env, c.get('user'))
    return c.json({
      ready: domainsReady(c.env),
      plan,
      target: c.env.SAAS_TARGET ?? null,
      max: MAX_DOMAINS_PER_SITE,
      // Domains still waiting for their TXT proof are checked again on every look.
      domains: await Promise.all(
        (site.domains ?? []).map((h) =>
          domainStatus(c.env, h, site.owner, site.name, plan === 'pro')
        )
      )
    })
  })

  app.post('/v1/sites/:name/domains', async (c) => {
    const user = c.get('user')
    const site = await ownedSite(c, c.req.param('name'))
    if (!domainsReady(c.env))
      throw new HttpError(
        503,
        'Custom domains aren’t switched on for Forge hosting yet.',
        'domains-off'
      )
    if ((await planFor(c.env, user, true)).plan !== 'pro')
      throw new HttpError(
        402,
        'Your own domain is part of Forge Pro. Upgrade, then connect it here.',
        'upgrade'
      )
    const body = z
      .object({ hostname: z.string().max(300) })
      .safeParse(await c.req.json().catch(() => null))
    if (!body.success) throw new HttpError(400, 'Type your domain, like www.bakery.com.')
    const checked = checkHostname(body.data.hostname, c.env)
    if ('problem' in checked) throw new HttpError(400, checked.problem)
    const domains = site.domains ?? []
    if (
      !domains.includes(checked.host) &&
      (await domainCount(c.env, user.id)) >= LIMITS.pro.domains
    )
      throw new HttpError(
        409,
        `Forge Pro includes ${LIMITS.pro.domains} custom domains. Remove one to add another.`,
        'domain-limit'
      )
    if (!domains.includes(checked.host) && domains.length >= MAX_DOMAINS_PER_SITE)
      throw new HttpError(
        400,
        `A site can have up to ${MAX_DOMAINS_PER_SITE} domains. Remove one first.`
      )
    const status = await claimDomain(c.env, checked.host, site.name, user.id)
    if (!domains.includes(checked.host))
      await putSite(c.env, {
        ...site,
        domains: [...domains, checked.host],
        updatedAt: new Date().toISOString()
      })
    return c.json(status)
  })

  /** Checks a domain's TXT proof now (the app also checks on its own every half minute). */
  app.post('/v1/sites/:name/domains/:host/check', async (c) => {
    const user = c.get('user')
    const site = await ownedSite(c, c.req.param('name'))
    const host = c.req.param('host').toLowerCase()
    if (!(site.domains ?? []).includes(host))
      throw new HttpError(404, 'That domain isn’t on this site.')
    if ((await planFor(c.env, user, true)).plan !== 'pro')
      throw new HttpError(
        402,
        'Your own domain is part of Forge Pro. Upgrade, then connect it here.',
        'upgrade'
      )
    return c.json(await verifyDomain(c.env, host, user.id, site.name))
  })

  app.delete('/v1/sites/:name/domains/:host', async (c) => {
    const site = await ownedSite(c, c.req.param('name'))
    const host = c.req.param('host').toLowerCase()
    await removeDomain(c.env, host, c.get('user').id, site.name)
    await putSite(c.env, { ...site, domains: (site.domains ?? []).filter((h) => h !== host) })
    return c.json({ ok: true })
  })
}
