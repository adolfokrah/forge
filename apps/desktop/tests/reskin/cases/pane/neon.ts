import type { ElectronApplication, Page } from '@playwright/test'
import { openSample, sidebarRow } from '../../../e2e/launch'
import type { Case } from '../../cases'

// The e2e Sample Shop has no Neon. These stand in for a site with Neon added: main's
// handlers for the connector list and the Neon views answer with made-up data.

const day = (daysAgo: number, h: number, m: number): string => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

const MESSAGES = [
  ['Kofi Mensah', 'kofi@example.com', 'Hello! Do you ship to Kumasi?', day(0, 10, 12)],
  ['Ama Owusu', 'ama@example.com', 'Can I book the 3pm slot?', day(0, 9, 40)],
  ['Yaw Boateng', 'yaw@example.com', 'Loved the new menu page', day(1, 16, 2)],
  ['Efua Asante', 'efua@example.com', 'Is there a student discount?', day(1, 11, 25)],
  ['Kwame Ofori', 'kwame@example.com', 'Please call me back', day(2, 16, 48)],
  ['Abena Darko', 'abena@example.com', 'Do you deliver on Sundays?', day(3, 8, 12)],
  ['Kojo Antwi', 'kojo@example.com', 'Great service, thank you', day(3, 7, 55)],
  ['Esi Quaye', 'esi@example.com', 'Where can I park?', day(4, 21, 30)],
  ['Nana Agyei', 'nana@example.com', 'Can I change my order?', day(4, 14, 2)],
  ['Akua Sarpong', 'akua@example.com', 'Is the shop open on holidays?', day(5, 19, 44)],
  ['Fiifi Addo', 'fiifi@example.com', 'Need an invoice for my order', day(5, 9, 0)],
  ['Adjoa Mensah', 'adjoa@example.com', 'Hi, are you hiring?', day(6, 12, 0)],
  ['Kwesi Owusu', 'kwesi@example.com', 'Thanks for the quick reply', day(6, 10, 0)]
]

const FILES = [
  ['hero-bakery.jpg', 412, day(0, 10, 2), true],
  ['menu-autumn.pdf', 1229, day(0, 9, 40), false],
  ['croissant.webp', 86, day(1, 12, 0), true],
  ['team-photo.jpg', 640, day(1, 9, 0), true],
  ['opening-hours.png', 120, day(2, 9, 0), true],
  ['logo-dark.svg', 8, day(4, 9, 0), true],
  ['gift-card.png', 210, day(5, 9, 0), true],
  ['price-list.csv', 4, day(6, 9, 0), false]
] as const

const PEOPLE = [
  ['Kofi Mensah', 'kofi@example.com', true, day(0, 10, 12)],
  ['Ama Owusu', 'ama@example.com', true, day(0, 9, 40)],
  ['', 'yaw@example.com', false, day(1, 18, 3)],
  ['Efua Asante', 'efua@example.com', true, day(1, 11, 25)],
  ['Kwame Ofori', 'kwame@example.com', true, day(2, 16, 48)],
  ['Abena Darko', 'abena@example.com', false, day(3, 8, 12)],
  ['Kojo Antwi', 'kojo@example.com', true, day(3, 7, 55)],
  ['Esi Quaye', 'esi@example.com', true, day(4, 21, 30)],
  ['Nana Agyei', 'nana@example.com', true, day(4, 14, 2)],
  ['Akua Sarpong', 'akua@example.com', false, day(5, 19, 44)]
] as const

/** Answers main's Neon handlers with the data above, then opens the Neon page. */
async function openNeon(win: Page, app: ElectronApplication): Promise<void> {
  await app.evaluate(
    ({ ipcMain }, data) => {
      const ok = (value: unknown): unknown => ({ success: true, data: value })
      const handlers = (
        ipcMain as unknown as { _invokeHandlers: Map<string, (...a: unknown[]) => unknown> }
      )._invokeHandlers
      const list = handlers.get('connectors:list')!
      const replace = (channel: string, fn: (...a: unknown[]) => unknown): void => {
        ipcMain.removeHandler(channel)
        ipcMain.handle(channel, fn)
      }
      replace('connectors:list', async (...a) => {
        const res = (await list(...a)) as { success: boolean; data: { id: string }[] }
        if (!res.success) return res
        return ok(res.data.map((c) => (c.id === 'neon' ? { ...c, added: true } : c)))
      })
      replace('db:status', () => ok({ state: 'ready' }))
      replace('db:tables', () =>
        ok([
          { schema: 'public', name: 'messages', label: 'messages', rows: 48 },
          { schema: 'public', name: 'signups', label: 'signups', rows: 312 },
          { schema: 'public', name: 'orders', label: 'orders', rows: 27 }
        ])
      )
      replace('db:rows', () =>
        ok({
          columns: [
            { name: 'id', type: 'integer', masked: false },
            { name: 'name', type: 'text', masked: false },
            { name: 'email', type: 'text', masked: false },
            { name: 'message', type: 'text', masked: false },
            { name: 'created_at', type: 'timestamp with time zone', masked: false }
          ],
          rows: data.messages.map(([name, email, message, at], i) => ({
            id: String(i + 1),
            name,
            email,
            message,
            created_at: at
          })),
          total: 48,
          page: 0,
          pageSize: 13
        })
      )
      replace('storage:status', () =>
        ok({
          state: 'ready',
          buckets: [
            { name: 'photos', public: true },
            { name: 'uploads', public: false },
            { name: 'invoices', public: false }
          ]
        })
      )
      replace('storage:list', () =>
        ok({
          files: data.files.map(([key, kb, modified, image]) => ({
            key,
            size: (kb as number) * 1024,
            modified,
            image
          })),
          cursor: null
        })
      )
      replace('storage:thumbnail', () => ok(null))
      replace('accounts:status', () => ok({ state: 'ready' }))
      replace('accounts:list', () =>
        ok(
          data.people.map(([name, email, verified, created], i) => ({
            id: `u${i}`,
            name,
            email,
            verified,
            created
          }))
        )
      )
    },
    { messages: MESSAGES, files: FILES, people: PEOPLE }
  )
  await openSample(win)
  await sidebarRow(win, 'Neon').click()
}

/** The Neon page: its Database, Storage and Accounts sections. */
export const PANE_NEON: Case[] = [
  { name: 'neon', frame: 'split-neon', reach: (win, app) => openNeon(win, app) },
  {
    name: 'neon-storage',
    frame: 'split-neon-storage',
    reach: async (win, app) => {
      await openNeon(win, app)
      await win.getByRole('tab', { name: 'Storage' }).click()
    }
  },
  {
    name: 'neon-accounts',
    frame: 'split-neon-accounts',
    reach: async (win, app) => {
      await openNeon(win, app)
      await win.getByRole('tab', { name: 'Accounts' }).click()
      await win.getByTitle('Remove this account').nth(2).click()
    }
  }
]
