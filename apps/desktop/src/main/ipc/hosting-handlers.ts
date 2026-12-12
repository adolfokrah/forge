import { ipcMain } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { isBusy } from '../services/agents/runner'
import { hostingStatus, openPublishedSite, publishProject } from '../services/hosting/site-actions'
import {
  checkDomain,
  checkName,
  connectDomain,
  disconnectDomain,
  siteDomains,
  billingUsage,
  hostingPlan,
  setSpendingCap,
  openBilling,
  openInvoice,
  isAdmin,
  adminStats,
  siteAnalytics,
  liveEnv,
  siteLogHistory,
  startTail,
  stopTail,
  unpublish
} from '../services/hosting/publish'

const Id = z.string().uuid()
const Name = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single dashes.')
  .min(3, 'Use at least 3 characters.')
  .max(40, 'Use at most 40 characters.')

const publishing = new Set<string>()

export function registerHostingHandlers(): void {
  ipcMain.handle('hosting:status', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_STATUS_FAILED', () => hostingStatus(p.data))
  })

  ipcMain.handle('hosting:check', (_e, name: unknown) => {
    const n = Name.safeParse(name)
    if (!n.success)
      return toResult('HOSTING_CHECK_FAILED', async () => ({
        available: false,
        mine: false,
        reason: n.error.issues[0]?.message ?? 'Invalid name.',
        url: ''
      }))
    return toResult('HOSTING_CHECK_FAILED', () => checkName(n.data))
  })

  ipcMain.handle('hosting:publish', (_e, projectId: unknown, name: unknown) => {
    const a = z.tuple([Id, Name]).safeParse([projectId, name])
    if (!a.success) return err(a.error.issues[0]?.message ?? 'Check the name.', 'INVALID_NAME')
    if (isBusy(a.data[0])) return err('Wait for Forge to finish its current change.', 'BUSY')
    if (publishing.has(a.data[0])) return err('Already publishing.', 'BUSY')
    publishing.add(a.data[0])
    return toResult('HOSTING_PUBLISH_FAILED', () => publishProject(...a.data)).finally(() =>
      publishing.delete(a.data[0])
    )
  })

  ipcMain.handle('hosting:unpublish', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_UNPUBLISH_FAILED', async () => (await unpublish(p.data), null))
  })

  ipcMain.handle('hosting:analytics', (_e, projectId: unknown, days: unknown) => {
    const a = z.tuple([Id, z.number().int().min(1).max(30)]).safeParse([projectId, days])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_ANALYTICS_FAILED', () => siteAnalytics(...a.data))
  })

  ipcMain.handle('hosting:env', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_ENV_FAILED', () => liveEnv(p.data))
  })

  ipcMain.handle('hosting:logs', (_e, projectId: unknown, range: unknown) => {
    const Ms = z.number().int().min(0)
    const a = z.tuple([Id, z.object({ from: Ms, to: Ms })]).safeParse([projectId, range])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_LOGS_FAILED', () => siteLogHistory(...a.data))
  })

  ipcMain.handle('hosting:tail-start', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_TAIL_FAILED', async () => (await startTail(p.data), null))
  })

  ipcMain.handle('hosting:tail-stop', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_TAIL_FAILED', async () => (await stopTail(p.data), null))
  })

  ipcMain.handle('hosting:plan', (_e, fresh: unknown) =>
    toResult('HOSTING_PLAN_FAILED', () => hostingPlan(fresh === true))
  )

  // Forge's own admin stats. Forge Cloud decides who is an admin; this only asks.
  ipcMain.handle('admin:is-admin', () => toResult('ADMIN_FAILED', isAdmin))
  ipcMain.handle('admin:stats', (_e, days: unknown) => {
    const d = z.number().int().min(1).max(90).safeParse(days)
    if (!d.success) return err('Pick 1 to 90 days.', 'INVALID_DAYS')
    return toResult('ADMIN_FAILED', () => adminStats(d.data))
  })

  ipcMain.handle('hosting:billing', (_e, kind: unknown) => {
    const k = z.enum(['upgrade', 'manage']).safeParse(kind)
    if (!k.success) return err('Unknown billing action.', 'INVALID_ARG')
    return toResult('HOSTING_BILLING_FAILED', async () => (await openBilling(k.data), null))
  })

  ipcMain.handle('hosting:usage', () => toResult('HOSTING_USAGE_FAILED', billingUsage))

  ipcMain.handle('hosting:cap', (_e, cents: unknown) => {
    const c = z.number().int().min(0).max(1_000_000).nullable().safeParse(cents)
    if (!c.success) return err('Enter an amount in dollars, like 20.', 'INVALID_ARG')
    return toResult('HOSTING_CAP_FAILED', async () => (await setSpendingCap(c.data), null))
  })

  ipcMain.handle('hosting:invoice', (_e, url: unknown) => {
    const u = z.string().url().max(2000).safeParse(url)
    if (!u.success) return err('Unknown invoice.', 'INVALID_ARG')
    return toResult('HOSTING_INVOICE_FAILED', async () => (await openInvoice(u.data), null))
  })

  ipcMain.handle('hosting:domains', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_DOMAINS_FAILED', () => siteDomains(p.data))
  })

  ipcMain.handle('hosting:domain-add', (_e, projectId: unknown, hostname: unknown) => {
    const a = z.tuple([Id, z.string().min(1).max(300)]).safeParse([projectId, hostname])
    if (!a.success) return err('Type your domain, like www.bakery.com.', 'INVALID_ARG')
    return toResult('HOSTING_DOMAIN_FAILED', () => connectDomain(...a.data))
  })

  ipcMain.handle('hosting:domain-check', (_e, projectId: unknown, hostname: unknown) => {
    const a = z.tuple([Id, z.string().min(1).max(300)]).safeParse([projectId, hostname])
    if (!a.success) return err('Unknown domain.', 'INVALID_ARG')
    return toResult('HOSTING_DOMAIN_FAILED', () => checkDomain(...a.data))
  })

  ipcMain.handle('hosting:domain-remove', (_e, projectId: unknown, hostname: unknown) => {
    const a = z.tuple([Id, z.string().min(1).max(300)]).safeParse([projectId, hostname])
    if (!a.success) return err('Unknown domain.', 'INVALID_ARG')
    return toResult('HOSTING_DOMAIN_FAILED', async () => (await disconnectDomain(...a.data), null))
  })

  ipcMain.handle('hosting:open', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HOSTING_OPEN_FAILED', async () => (await openPublishedSite(p.data), null))
  })
}
