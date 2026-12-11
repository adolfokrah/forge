import { shell } from 'electron'
import type { AdminStats, BillingUsage, HostingPlan } from '@shared/models'
import { loadToken, requireToken } from '../github/auth'
import { cloud, FORGE_CLOUD } from './cloud-client'

/* ---------- Forge's own admin stats ---------- */

/** Whether the signed-in GitHub account is one of Forge's admins (Forge Cloud decides). */
export async function isAdmin(): Promise<boolean> {
  if (!loadToken()) return false
  const res = await fetch(`${FORGE_CLOUD}/v1/admin/me`, {
    headers: { Authorization: `Bearer ${requireToken()}` }
  }).catch(() => null)
  return res?.status === 204
}

/** Forge-wide usage numbers for the last `days` days (admins only). */
export async function adminStats(days: number): Promise<AdminStats> {
  return cloud<AdminStats>(`/v1/admin/stats?days=${days}`)
}

/* ---------- hosting plan (paid through Stripe on Forge Cloud) ---------- */

/** The person's hosting plan; `fresh` asks Forge Cloud to re-check Stripe. */
export async function hostingPlan(fresh = false): Promise<HostingPlan> {
  const b = await cloud<HostingPlan & { limits: Record<string, { serverBytes: number }> }>(
    `/v1/billing${fresh ? '?fresh=1' : ''}`
  )
  return {
    plan: b.plan,
    status: b.status,
    renewsAt: b.renewsAt,
    cancelsAtPeriodEnd: b.cancelsAtPeriodEnd,
    plans: b.plans ?? [],
    sites: b.sites,
    domains: b.domains
  }
}

/** This billing period's usage and charges. */
export const billingUsage = (): Promise<BillingUsage> => cloud<BillingUsage>('/v1/billing/usage')

/** Sets (cents) or removes (null) the monthly limit on extra charges. */
export async function setSpendingCap(cents: number | null): Promise<void> {
  await cloud('/v1/billing/cap', { method: 'PUT', body: JSON.stringify({ cents }) })
}

/** Opens a Stripe invoice page. */
export async function openInvoice(url: string): Promise<void> {
  if (!/^https:\/\/invoice\.stripe\.com\//.test(url)) throw new Error('Not a Stripe invoice link.')
  await shell.openExternal(url)
}

/** Opens Stripe Checkout (upgrade) or Stripe's billing page (manage) in the browser. */
export async function openBilling(kind: 'upgrade' | 'manage'): Promise<void> {
  const { url } = await cloud<{ url: string }>(
    kind === 'upgrade' ? '/v1/billing/checkout' : '/v1/billing/portal',
    { method: 'POST' }
  )
  // Only Stripe's own pages are opened.
  if (!/^https:\/\/(checkout|billing)\.stripe\.com\//.test(url))
    throw new Error('Forge hosting returned an unexpected billing link.')
  await shell.openExternal(url)
}
