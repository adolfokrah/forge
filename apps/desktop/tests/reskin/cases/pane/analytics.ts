import type { ElectronApplication, Page } from '@playwright/test'
import { openSample } from '../../../e2e/launch'
import type { Case } from '../../cases'

const day = (i: number): string => new Date(Date.UTC(2026, 11, 2 + i)).toISOString().slice(0, 10)
const visitors = [210, 260, 240, 330, 420, 380, 500]

/** What main answers for a published site (the e2e Sample Shop isn't), as the frames show. */
const HOSTING: Record<string, unknown> = {
  'hosting:status': {
    site: {
      name: 'forge-website',
      url: 'https://forge-website.forge-app.site',
      publishedAt: new Date(Date.now() - 86400_000).toISOString()
    },
    suggested: 'forge-website',
    githubConnected: true,
    hasChanges: true
  },
  'hosting:analytics': {
    days: 7,
    series: visitors.map((_, i) => ({
      date: day(i),
      requests: 900,
      errors: i === 4 ? 3 : 0,
      cpuMs: 1
    })),
    visits: {
      live: [{ key: 'now', visits: 3, visitors: 3 }],
      daily: visitors.map((v, i) => ({ key: day(i), visits: Math.round(v * 2.3), visitors: v })),
      countries: [
        { key: 'GH', visits: 1204 },
        { key: 'NG', visits: 611 },
        { key: 'US', visits: 402 },
        { key: 'GB', visits: 288 }
      ],
      pages: [
        { key: '/', visits: 3410 },
        { key: '/install', visits: 1202 },
        { key: '/about', visits: 644 },
        { key: '/changelog', visits: 380 }
      ],
      referrers: [
        { key: 'google.com', visits: 1120 },
        { key: 'github.com', visits: 802 },
        { key: '', visits: 540 },
        { key: 'x.com', visits: 201 }
      ],
      devices: [
        { key: 'desktop', visits: 71 },
        { key: 'mobile', visits: 26 },
        { key: 'tablet', visits: 3 }
      ],
      cities: [
        { key: 'Accra', country: 'GH', lat: 0, lon: 0, visits: 800 },
        { key: 'Lagos', country: 'NG', lat: 0, lon: 0, visits: 500 },
        { key: 'Kumasi', country: 'GH', lat: 0, lon: 0, visits: 300 },
        { key: 'London', country: 'GB', lat: 0, lon: 0, visits: 250 }
      ]
    }
  },
  'hosting:domains': {
    ready: true,
    plan: 'pro',
    max: 3,
    domains: [
      {
        hostname: 'forgewebsite.com',
        state: 'dns',
        message: '',
        apex: true,
        record: { type: 'CNAME', name: 'forgewebsite.com', value: 'forge-website.forge-app.site' },
        records: [
          {
            type: 'TXT',
            name: '_forge-verify.forgewebsite.com',
            value: 'forge-verify=0bd8fcf84489268fcf3111a2c7e9d40b6a51f3e2d8c7b9a0e1f2d3c4b5a69788'
          },
          { type: 'CNAME', name: 'forgewebsite.com', value: 'forge-website.forge-app.site' }
        ]
      }
    ]
  },
  'hosting:plan': {
    plan: 'pro',
    status: 'active',
    renewsAt: null,
    cancelsAtPeriodEnd: false,
    plans: [],
    domains: { used: 1, included: 3 }
  }
}

/** Opens the Sample Shop as if it were published, with visitors and a domain being set up. */
export async function openPublished(win: Page, app: ElectronApplication): Promise<void> {
  await app.evaluate(({ ipcMain }, answers) => {
    for (const [channel, data] of Object.entries(answers)) {
      ipcMain.removeHandler(channel)
      ipcMain.handle(channel, () => ({ success: true, data }))
    }
  }, HOSTING)
  await openSample(win)
}

/** The pane's analytics frames. */
export const PANE_ANALYTICS: Case[] = [
  {
    name: 'analytics',
    frame: 'split-analytics',
    reach: async (win, app) => {
      await openPublished(win, app)
      await win.getByRole('button', { name: 'New tab', exact: true }).click()
      await win.getByRole('menuitem', { name: 'Analytics' }).click()
      await win.getByText('Top pages').waitFor()
    }
  }
]
