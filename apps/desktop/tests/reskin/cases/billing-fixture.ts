import type { ElectronApplication } from '@playwright/test'
import type { BillingUsage, HostingPlan } from '../../../src/shared/models'

// Forge Cloud isn't reachable in tests, so the Billing pages are shown with this data,
// close to the design's (a Pro plan in December).

const PLAN: HostingPlan = {
  plan: 'pro',
  status: 'active',
  renewsAt: '2027-01-01T00:00:00Z',
  cancelsAtPeriodEnd: false,
  plans: [
    {
      id: 'free',
      name: 'Free',
      amount: 0,
      currency: 'usd',
      features: [
        'Sites with no server code: free and unlimited',
        'A forge-app.site address',
        'Visitors and top pages'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      amount: 1200,
      currency: 'usd',
      features: [
        'Sites with server code: forms, sign-in, payments',
        'Your own domain',
        'Server requests and server time included',
        'A spending limit you choose'
      ]
    }
  ]
}

const line = (used: number, included: number, cents = 0): BillingUsage['current']['requests'] => ({
  used,
  included,
  extra: Math.max(0, used - included),
  pricePerMillion: 30,
  cents
})

const USAGE: BillingUsage = {
  period: { start: '2026-12-01T00:00:00Z', end: '2027-01-01T00:00:00Z' },
  plan: 'pro',
  limitBytes: 10_000_000,
  allowance: { requests: 10_000_000, cpuMs: 12_000_000 },
  current: { requests: line(486_210, 10_000_000), cpuMs: line(10_104_880, 12_000_000), cents: 0 },
  estimate: {
    requests: line(1_000_000, 10_000_000),
    cpuMs: line(20_900_000, 12_000_000, 267),
    cents: 267
  },
  daily: Array.from({ length: 15 }, (_, i) => ({
    date: `2026-12-${String(i + 1).padStart(2, '0')}`,
    requests: 30_000 + i * 600,
    cpuMs: 560_000 + i * 18_000
  })),
  paused: [],
  pauseReason: null,
  cap: 2000,
  extraSites: { peak: 4, billable: 1, cents: 300 },
  sites: [
    { name: 'cashiar-shop', url: '', serverBytes: 1, requests: 402_118, errors: 12, cpuMs: 8_600 },
    { name: 'amas-bakery', url: '', serverBytes: 1, requests: 84_092, errors: 0, cpuMs: 1_500 },
    { name: 'forge-website', url: '', serverBytes: null, requests: 0, errors: 0, cpuMs: 0 }
  ],
  invoices: ['12', '11', '10', '09'].map((n, i) => ({
    number: `INV-00${n}`,
    date: `2026-${String(12 - i).padStart(2, '0')}-01T00:00:00Z`,
    amount: i === 2 ? 1340 : 1200,
    currency: 'usd',
    status: 'paid',
    url: 'https://invoice.stripe.com/i/test'
  }))
}

/** Answers the Billing pages' plan and usage requests with the data above. */
export async function stubBilling(app: ElectronApplication): Promise<void> {
  await app.evaluate(
    ({ ipcMain }, { plan, usage }) => {
      ipcMain.removeHandler('hosting:plan')
      ipcMain.handle('hosting:plan', () => ({ success: true, data: plan }))
      ipcMain.removeHandler('hosting:usage')
      ipcMain.handle('hosting:usage', () => ({ success: true, data: usage }))
    },
    { plan: PLAN, usage: USAGE }
  )
}
