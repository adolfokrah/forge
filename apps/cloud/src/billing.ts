// Hosting plans, paid through Stripe. Stripe is the record of who pays: Forge Cloud
// keeps only the link from a GitHub user to their Stripe customer, and asks Stripe
// for the plan (cached for a minute). No webhook, so no webhook secret to manage.

export type Plan = 'free' | 'pro'

export interface PlanInfo {
  plan: Plan
  /** Stripe subscription status, e.g. active, past_due; null on the free plan. */
  status: string | null
  /** When Pro renews or (if cancelled) ends. */
  renewsAt: string | null
  cancelsAtPeriodEnd: boolean
}

/**
 * What each plan allows. The server code limit matches the Workers Free plan (3 MB
 * compressed). Sites count across the whole account; custom domains are per site. Pro can
 * host more than its included sites at EXTRA_SITE_CENTS a month each; each site's domains
 * are a hard cap.
 */
export const LIMITS: Record<Plan, { serverBytes: number; sites: number; domains: number }> = {
  free: { serverBytes: 3 * 1024 * 1024, sites: 1, domains: 0 },
  pro: { serverBytes: 10 * 1024 * 1024, sites: 5, domains: 2 }
}
/**
 * Custom domains across all of one account's sites: a ceiling against abuse (each domain is
 * a Cloudflare custom hostname and route Forge pays for), far above what a person needs.
 */
export const ACCOUNT_DOMAIN_CAP = 20
/** Each Pro site beyond LIMITS.pro.sites, per month. */
export const EXTRA_SITE_CENTS = 300

/** Pro's price, found by lookup key so it can be changed in Stripe without a code change. */
export const PRO_LOOKUP_KEY = 'forge_pro_monthly'
const PRO_DEFAULT = { amount: 900, currency: 'usd', name: 'Forge Pro' }

export interface BillingEnv {
  SITES: KVNamespace
  STRIPE_SECRET_KEY: string
}

export class StripeError extends Error {}

/** Stripe's API takes form-encoded bodies with bracketed keys. */
function form(data: Record<string, string | number | boolean | undefined>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(data)) if (v !== undefined) p.append(k, String(v))
  return p.toString()
}

export async function stripe<T>(
  env: BillingEnv,
  method: 'GET' | 'POST',
  path: string,
  data: Record<string, string | number | boolean | undefined> = {},
  /** Stripe ignores a repeat of the same request (with this key) for 24 hours. */
  idempotencyKey?: string
): Promise<T> {
  const body = form(data)
  const res = await fetch(
    `https://api.stripe.com/v1${path}${method === 'GET' && body ? `?${body}` : ''}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {})
      },
      body: method === 'POST' ? body : undefined
    }
  )
  const json = (await res.json()) as T & { error?: { message: string } }
  if (!res.ok) throw new StripeError(json.error?.message ?? `Stripe said ${res.status}`)
  return json
}

/**
 * Test-mode and live-mode Stripe accounts have separate customers, so each mode keeps
 * its own: switching to a live key never reuses a test customer (or a test plan).
 */
const stripeMode = (env: BillingEnv): 'live' | 'test' =>
  /^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY) ? 'live' : 'test'
const customerKey = (env: BillingEnv, userId: number): string =>
  stripeMode(env) === 'live' ? `customer:live:${userId}` : `customer:${userId}`
const planKey = (env: BillingEnv, userId: number): string =>
  stripeMode(env) === 'live' ? `plan:live:${userId}` : `plan:${userId}`

/** The caller's Stripe customer, made on first use. */
export async function customerFor(
  env: BillingEnv,
  user: { id: number; login: string },
  create: boolean
): Promise<string | null> {
  const saved = await env.SITES.get(customerKey(env, user.id))
  if (saved || !create) return saved
  // Two checkouts at once (KV can't tell they raced) get the same customer, not two.
  const c = await stripe<{ id: string }>(
    env,
    'POST',
    '/customers',
    {
      description: `GitHub ${user.login}`,
      'metadata[github_id]': user.id,
      'metadata[github_login]': user.login
    },
    `forge-customer-${user.id}`
  )
  await env.SITES.put(customerKey(env, user.id), c.id)
  return c.id
}

export async function planFor(
  env: BillingEnv,
  user: { id: number; login: string },
  fresh = false
): Promise<PlanInfo> {
  if (!fresh) {
    const cached = await env.SITES.get<PlanInfo>(planKey(env, user.id), 'json')
    if (cached) return cached
  }
  const free: PlanInfo = { plan: 'free', status: null, renewsAt: null, cancelsAtPeriodEnd: false }
  const customer = await customerFor(env, user, false)
  let info = free
  if (customer) {
    const subs = await stripe<{
      data: {
        status: string
        cancel_at_period_end: boolean
        items: { data: { current_period_end?: number; price: { lookup_key: string | null } }[] }
      }[]
    }>(env, 'GET', '/subscriptions', { customer, status: 'all', limit: 10 })
    // Past-due still counts as Pro while Stripe retries the card.
    const live = subs.data.find(
      (s) =>
        ['active', 'trialing', 'past_due'].includes(s.status) &&
        s.items.data.some((i) => i.price.lookup_key === PRO_LOOKUP_KEY)
    )
    if (live) {
      const end = live.items.data[0]?.current_period_end
      info = {
        plan: 'pro',
        status: live.status,
        renewsAt: end ? new Date(end * 1000).toISOString() : null,
        cancelsAtPeriodEnd: live.cancel_at_period_end
      }
    }
  }
  await env.SITES.put(planKey(env, user.id), JSON.stringify(info), { expirationTtl: 60 })
  return info
}

export interface PlanOffer {
  id: Plan
  name: string
  /** Price per month in the smallest currency unit (cents); 0 for free. */
  amount: number
  currency: string
  /** Only what Forge does today. */
  features: string[]
}

const FEATURES: Record<Plan, string[]> = {
  free: [
    'Publish 1 site on a free forge-app.site address',
    'Server code up to 3 MB per site',
    '100,000 server requests and 1 million ms of server time a month. Plain pages and images are free and unlimited. Over that, server sites pause until the next month; you’re never charged',
    'Visitor analytics: live visitors, countries, cities, pages',
    'Server keys kept secret, never in your public files'
  ],
  pro: [
    'Everything in Free',
    'Host up to 5 sites. Each additional site is $3.00 a month',
    'Your own domain, like www.bakery.com (2 included)',
    'Server code up to 10 MB per site, for bigger apps',
    '2 million server requests and 10 million ms of server time a month, then $1.00 per extra million requests and $0.05 per extra million ms, shown on your invoice',
    'Cancel any time from Manage billing'
  ]
}

/** The plans with Pro's current price from Stripe (cached 10 minutes). */
export async function planOffers(env: BillingEnv): Promise<PlanOffer[]> {
  let price = await env.SITES.get<{ amount: number; currency: string }>('price:pro', 'json')
  if (!price) {
    const found = await stripe<{ data: { unit_amount: number | null; currency: string }[] }>(
      env,
      'GET',
      '/prices',
      { 'lookup_keys[]': PRO_LOOKUP_KEY, active: true }
    )
    price = found.data[0]
      ? { amount: found.data[0].unit_amount ?? 0, currency: found.data[0].currency }
      : { amount: PRO_DEFAULT.amount, currency: PRO_DEFAULT.currency }
    await env.SITES.put('price:pro', JSON.stringify(price), { expirationTtl: 600 })
  }
  return [
    { id: 'free', name: 'Free', amount: 0, currency: price.currency, features: FEATURES.free },
    { id: 'pro', name: 'Pro', ...price, features: FEATURES.pro }
  ]
}

/** Pro's price id, creating the product and price in Stripe the first time. */
async function proPrice(env: BillingEnv): Promise<string> {
  const found = await stripe<{ data: { id: string }[] }>(env, 'GET', '/prices', {
    'lookup_keys[]': PRO_LOOKUP_KEY,
    active: true
  })
  if (found.data[0]) return found.data[0].id
  const price = await stripe<{ id: string }>(env, 'POST', '/prices', {
    currency: PRO_DEFAULT.currency,
    unit_amount: PRO_DEFAULT.amount,
    'recurring[interval]': 'month',
    lookup_key: PRO_LOOKUP_KEY,
    'product_data[name]': PRO_DEFAULT.name
  })
  return price.id
}

export interface Invoice {
  number: string | null
  date: string
  amount: number
  currency: string
  /** paid, open (waiting for payment), void, uncollectible. */
  status: string
  /** Stripe's page to view, pay or download it. */
  url: string | null
}

/** The caller's last 24 invoices, newest first; none before they ever upgraded. */
export async function invoicesFor(
  env: BillingEnv,
  user: { id: number; login: string }
): Promise<Invoice[]> {
  const customer = await customerFor(env, user, false)
  if (!customer) return []
  const list = await stripe<{
    data: {
      number: string | null
      created: number
      total: number
      currency: string
      status: string
      hosted_invoice_url: string | null
    }[]
  }>(env, 'GET', '/invoices', { customer, limit: 24 })
  return list.data
    .filter((i) => i.status !== 'draft')
    .map((i) => ({
      number: i.number,
      date: new Date(i.created * 1000).toISOString(),
      amount: i.total,
      currency: i.currency,
      status: i.status,
      url: i.hosted_invoice_url
    }))
}

/** A Stripe Checkout page for Pro; the person pays in their browser. */
export async function checkoutUrl(
  env: BillingEnv,
  user: { id: number; login: string },
  origin: string
): Promise<string> {
  const customer = await customerFor(env, user, true)
  const session = await stripe<{ url: string }>(env, 'POST', '/checkout/sessions', {
    mode: 'subscription',
    customer: customer!,
    'line_items[0][price]': await proPrice(env),
    'line_items[0][quantity]': 1,
    allow_promotion_codes: true,
    'subscription_data[metadata][github_id]': user.id,
    success_url: `${origin}/billing/done?status=paid`,
    cancel_url: `${origin}/billing/done?status=cancelled`
  })
  await env.SITES.delete(planKey(env, user.id))
  return session.url
}

/** Stripe's own page to change card, see invoices or cancel. */
export async function portalUrl(
  env: BillingEnv,
  user: { id: number; login: string },
  origin: string
): Promise<string> {
  const customer = await customerFor(env, user, true)
  const session = await stripe<{ url: string }>(env, 'POST', '/billing_portal/sessions', {
    customer: customer!,
    return_url: `${origin}/billing/done?status=managed`
  })
  await env.SITES.delete(planKey(env, user.id))
  return session.url
}

/** Compressed size of the site's server code, which is what the limit counts. */
export async function gzipSize(parts: (string | Uint8Array)[]): Promise<number> {
  const stream = new Blob(parts).stream().pipeThrough(new CompressionStream('gzip'))
  return (await new Response(stream).arrayBuffer()).byteLength
}

/** The page Stripe sends people back to; it only says to return to Forge. */
export function donePage(status: string | undefined): string {
  const text =
    status === 'paid'
      ? ['You’re on Forge Pro', 'Thanks! Go back to Forge: your plan updates within a minute.']
      : status === 'managed'
        ? ['All set', 'Go back to Forge. Any changes show there within a minute.']
        : ['No payment made', 'Nothing was charged. You can go back to Forge.']
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forge</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:15px/1.5 -apple-system,system-ui,sans-serif;background:#1f1f1f;color:#ccc}
@media (prefers-color-scheme:light){body{background:#f8f8f8;color:#3b3b3b}}main{max-width:360px;padding:24px;text-align:center}h1{font-size:20px;font-weight:600;margin:0 0 8px}</style></head>
<body><main><h1>${text[0]}</h1><p>${text[1]}</p></main></body></html>`
}
