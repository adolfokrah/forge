import { HttpError } from '../cf'
import type { Env, User } from '../env'
import { getSite, type SiteRecord } from '../sites'

/** The site, if it exists and belongs to the caller. */
export async function ownedSite(
  c: { env: Env; get: (k: 'user') => User },
  name: string,
  missing = 'That site isn’t published.'
): Promise<SiteRecord> {
  const site = await getSite(c.env, name)
  if (!site) throw new HttpError(404, missing)
  if (site.owner !== c.get('user').id)
    throw new HttpError(403, 'That site belongs to someone else.')
  return site
}
