// Emails about hosting usage, so nobody is surprised by a bill or a paused site.
// Each kind goes out at most once a month. Sent with Cloudflare Email Service from
// forge-app.site; when the binding or an address is missing, nothing is sent
// (Forge's Usage tab shows the same warnings).

import { customerFor, stripe, type BillingEnv } from './billing'

export interface AlertEnv extends BillingEnv {
  EMAIL?: {
    send(m: {
      from: string
      to: string
      subject: string
      text: string
      html?: string
    }): Promise<unknown>
  }
}

export const FROM = 'Forge <alerts@forge-app.site>'
export type AlertKind = 'near' | 'over' | 'paused' | 'cap'

const emailKey = (owner: number): string => `email:${owner}`

/** Remembers the address GitHub shows for someone (only when they made it public); forgets it once they hide it. */
export async function rememberEmail(
  env: { SITES: KVNamespace },
  owner: number,
  email: string | null
): Promise<void> {
  const saved = await env.SITES.get(emailKey(owner))
  if (email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    if (saved !== email) await env.SITES.put(emailKey(owner), email)
  } else if (saved !== null) await env.SITES.delete(emailKey(owner))
}

/** The person's address: the one they paid with on Stripe, else their public GitHub one. */
export async function addressOf(env: AlertEnv, owner: number): Promise<string | null> {
  const customer = await customerFor(env, { id: owner, login: '' }, false)
  if (customer) {
    const c = await stripe<{ email: string | null }>(env, 'GET', `/customers/${customer}`).catch(
      () => null
    )
    if (c?.email) return c.email
  }
  return env.SITES.get(emailKey(owner))
}

const SIGN_OFF =
  '\n\nYou can see the details any time in Forge: open a published project, click the arrow next to Live, then Hosting & billing → Usage.\n\n— Forge'

/** A sample alert to the person themself (at most once an hour); returns the address, partly hidden. */
export async function sendTestAlert(env: AlertEnv, owner: number, body: string): Promise<string> {
  const key = `alert-test:${owner}`
  if (await env.SITES.get(key)) throw new Error('A test email was sent less than an hour ago.')
  if (!env.EMAIL) throw new Error('Email isn’t set up on Forge hosting yet.')
  const to = await addressOf(env, owner)
  if (!to)
    throw new Error(
      'No email address found: pay for Pro with one, or make your GitHub email public.'
    )
  // Counted before sending, so a failed or repeated send still waits the hour.
  await env.SITES.put(key, '1', { expirationTtl: 3600 })
  await env.EMAIL.send({
    from: FROM,
    to,
    subject: 'Test: how Forge usage emails look',
    text: body + SIGN_OFF
  })
  return to.replace(/^(.).*(@.*)$/, '$1•••$2')
}

/** Sends one alert, once per month per kind. Returns whether it was sent. */
export async function sendAlert(
  env: AlertEnv,
  owner: number,
  month: string,
  kind: AlertKind,
  subject: string,
  body: string
): Promise<boolean> {
  const sentKey = `alert:${owner}:${month}:${kind}`
  if (!env.EMAIL || (await env.SITES.get(sentKey))) return false
  const to = await addressOf(env, owner)
  if (!to) return false
  try {
    await env.EMAIL.send({ from: FROM, to, subject, text: body + SIGN_OFF })
  } catch (e) {
    console.log(`alert ${kind} to ${owner} failed:`, (e as Error).message)
    return false
  }
  await env.SITES.put(sentKey, '1', { expirationTtl: 40 * 86_400 })
  return true
}
