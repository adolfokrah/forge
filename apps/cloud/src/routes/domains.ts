// Customer domains (Pro): connecting, checking and removing a site's own domains.

import { z } from 'zod'
import { ACCOUNT_DOMAIN_CAP, LIMITS, planFor } from '../billing'
import { domainCount } from '../limits'
import { HttpError } from '../cf'
import {
  checkHostname,
  claimDomain,
  countedIn,
  domainsReady,
  domainStatus,
  domainUnits,
  partnerHost,
  removeDomain,
  verifyDomain
} from '../domains'
import type { App } from '../env'
import { withOwnerLock } from '../owner-gate'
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
    await owned(c, c.req.param('name'), MISSING)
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
    // The site's domain list is read, added to and saved: one change at a time per owner,
    // so two at once can't both pass the limits or save over each other.
    return withOwnerLock(c.env, user.id, async () => {
      const site = await owned(c, c.req.param('name'), MISSING)
      const domains = site.domains ?? []
      // A bare domain comes with its www (and back): both connect, and count as one.
      const isNew = !countedIn(domains, checked.host)
      // Pro's custom domains are per site: each site can have LIMITS.pro.domains of them.
      if (isNew && domainUnits(domains) >= LIMITS.pro.domains)
        throw new HttpError(
          409,
          `Forge Pro includes ${LIMITS.pro.domains} custom domains per site. Remove one to add another.`,
          'domain-limit'
        )
      if (isNew && (await domainCount(c.env, user.id)) >= ACCOUNT_DOMAIN_CAP)
        throw new HttpError(
          409,
          `Your account has ${ACCOUNT_DOMAIN_CAP} custom domains, the most one account can have. Remove one, or write to Forge support for more.`,
          'domain-limit'
        )
      const status = await claimDomain(c.env, checked.host, site.name, user.id)
      const added = [checked.host]
      // Its partner too, unless it's invalid here or someone else holds it: the typed one
      // still works on its own. Asked again even when listed, so a lapsed claim comes back
      // (claiming a connected domain only reports its state).
      const partner = partnerHost(checked.host)
      if (partner && !('problem' in checkHostname(partner, c.env))) {
        const ok = await claimDomain(c.env, partner, site.name, user.id).then(
          () => true,
          () => false
        )
        if (ok) added.push(partner)
      }
      const fresh = added.filter((h) => !domains.includes(h))
      // The typed one first: the site's home is its first live domain.
      if (fresh.length)
        await putSite(c.env, {
          ...site,
          domains: [...domains, ...fresh],
          updatedAt: new Date().toISOString()
        })
      return c.json(status)
    })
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
    await owned(c, c.req.param('name'), MISSING)
    return withOwnerLock(c.env, c.get('user').id, async () => {
      const site = await owned(c, c.req.param('name'), MISSING)
      const host = c.req.param('host').toLowerCase()
      // A bare domain and its www go together.
      const partner = partnerHost(host)
      const gone = [host, ...(partner && (site.domains ?? []).includes(partner) ? [partner] : [])]
      for (const h of gone) await removeDomain(c.env, h, c.get('user').id, site.name)
      await putSite(c.env, {
        ...site,
        domains: (site.domains ?? []).filter((h) => !gone.includes(h))
      })
      return c.json({ ok: true })
    })
  })
}
