// Customer domains (Pro): connecting, checking and removing a site's own domains.

import { z } from 'zod'
import { ACCOUNT_DOMAIN_CAP, LIMITS, planFor } from '../billing'
import { domainCount } from '../limits'
import { HttpError } from '../cf'
import {
  checkHostname,
  claimDomain,
  domainsReady,
  domainStatus,
  removeDomain,
  verifyDomain
} from '../domains'
import type { App, Env, User } from '../env'
import { putSite, type SiteRecord } from '../sites'
import { ownedSite as owned } from './owned-site'

const MISSING = 'Publish the site first, then connect your domain.'

/** Registers the customer domain routes (signed in). */
export function domainRoutes(app: App): void {
  app.get('/v1/sites/:name/domains', async (c) => {
    const site = await owned(c, c.req.param('name'), MISSING)
    const { plan } = await planFor(c.env, c.get('user'))
    return c.json({
      ready: domainsReady(c.env),
      plan,
      target: c.env.SAAS_TARGET ?? null,
      max: LIMITS.pro.domains,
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
    const site = await owned(c, c.req.param('name'), MISSING)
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
    // Pro's custom domains are per site: each site can have LIMITS.pro.domains of them.
    if (!domains.includes(checked.host) && domains.length >= LIMITS.pro.domains)
      throw new HttpError(
        409,
        `Forge Pro includes ${LIMITS.pro.domains} custom domains per site. Remove one to add another.`,
        'domain-limit'
      )
    if (
      !domains.includes(checked.host) &&
      (await domainCount(c.env, user.id)) >= ACCOUNT_DOMAIN_CAP
    )
      throw new HttpError(
        409,
        `Your account has ${ACCOUNT_DOMAIN_CAP} custom domains, the most one account can have. Remove one, or write to Forge support for more.`,
        'domain-limit'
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
    const site = await owned(c, c.req.param('name'), MISSING)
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
    const site = await owned(c, c.req.param('name'), MISSING)
    const host = c.req.param('host').toLowerCase()
    await removeDomain(c.env, host, c.get('user').id, site.name)
    await putSite(c.env, { ...site, domains: (site.domains ?? []).filter((h) => h !== host) })
    return c.json({ ok: true })
  })
}
