// Once a day, after the usage job: every site published in the last day is asked for its
// home page. One that answers with a server error (its code throws, a binding is missing)
// is noted, its owner is told, and so are Forge's admins, so nobody learns it from a visitor.

import { addressOf, FROM, type AlertEnv } from './alerts'
import { siteUrl } from './names'
import { allOwners, sitesOf, type SiteRecord } from './sites'

export interface HealthEnv extends AlertEnv {
  SUBDOMAIN: string
  SITES_DOMAIN?: string
  ADMIN_GITHUB_IDS?: string
}

const DAY = 24 * 60 * 60 * 1000

/** A site published in the last day and not paused on purpose. */
const recent = (s: SiteRecord, now: Date): boolean =>
  !s.paused && now.getTime() - new Date(s.updatedAt).getTime() < DAY

/** What the site answered: its status, and Cloudflare's error number when it shows one. */
async function askSite(
  url: string,
  fetchImpl: typeof fetch
): Promise<{ status: number; cfError: string | null }> {
  const res = await fetchImpl(`${url}/`, {
    redirect: 'manual',
    headers: { 'User-Agent': 'forge-cloud health check' },
    signal: AbortSignal.timeout(15_000)
  })
  const body = res.status >= 500 ? await res.text().catch(() => '') : ''
  return { status: res.status, cfError: /Error (1\d{3})/.exec(body)?.[1] ?? null }
}

async function tell(
  env: HealthEnv,
  to: string | null,
  subject: string,
  text: string
): Promise<void> {
  if (!to || !env.EMAIL) return
  await env.EMAIL.send({ from: FROM, to, subject, text }).catch((e) =>
    console.log(`health email to ${to} failed:`, (e as Error).message)
  )
}

/**
 * Checks the sites published in the last day; returns the names of those answering
 * with a server error. Each is reported once a day.
 */
export async function checkRecentSites(
  env: HealthEnv,
  now = new Date(),
  fetchImpl: typeof fetch = fetch
): Promise<string[]> {
  const broken: string[] = []
  const day = now.toISOString().slice(0, 10)
  const admins = (env.ADMIN_GITHUB_IDS ?? '').split(',').map(Number).filter(Number.isFinite)
  for (const owner of await allOwners(env)) {
    for (const site of (await sitesOf(env, owner)).filter((s) => recent(s, now))) {
      const url = siteUrl(site.name, env)
      let answer: { status: number; cfError: string | null }
      try {
        answer = await askSite(url, fetchImpl)
      } catch {
        continue // unreachable from here: not the site's doing
      }
      if (answer.status < 500) {
        await env.SITES.delete(`broken:${site.name}`)
        continue
      }
      broken.push(site.name)
      const what =
        answer.cfError === '1101'
          ? 'its server code throws an error'
          : `HTTP ${answer.status}${answer.cfError ? `, Cloudflare error ${answer.cfError}` : ''}`
      console.log(`broken site ${site.name} (owner ${owner}): ${what}`)
      await env.SITES.put(
        `broken:${site.name}`,
        JSON.stringify({
          owner,
          status: answer.status,
          cfError: answer.cfError,
          at: now.toISOString()
        }),
        { expirationTtl: 2 * 86_400 }
      )
      const once = `alert:broken:${site.name}:${day}`
      if (await env.SITES.get(once)) continue
      await env.SITES.put(once, '1', { expirationTtl: 2 * 86_400 })
      await tell(
        env,
        await addressOf(env, owner),
        `Your Forge site ${site.name} answers with an error`,
        `${url} is live, but ${what}, so visitors see an error page instead of the site.\n\nOpen the project in Forge and publish it again; if it still fails, ask Forge in the chat to fix it (the chat can look at the live site).\n\n— Forge`
      )
      for (const admin of admins)
        if (admin !== owner)
          await tell(
            env,
            await addressOf(env, admin),
            `Broken site on Forge hosting: ${site.name}`,
            `${url} (owner ${site.ownerLogin}, ${owner}) answers with ${what} since its publish at ${site.updatedAt}.\n\nWorker logs: npx wrangler tail ${site.name} from apps/cloud.`
          )
    }
  }
  return broken
}
