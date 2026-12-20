import { expect, test, type Page } from '@playwright/test'
import { launch, openSample, openSettings, sidebarRow, toHome } from './launch'

const FORGE_SECTIONS = [
  'AI helpers',
  'Accounts',
  'Hosting & domains',
  'Appearance',
  'Projects',
  'Keyboard shortcuts'
]

const nav = (win: Page): ReturnType<Page['getByRole']> =>
  win.getByRole('navigation', { name: 'Settings sections' })
const navItem = (win: Page, name: string): ReturnType<Page['getByRole']> =>
  nav(win).getByRole('button', { name, exact: true })
const heading = (win: Page, name: string): ReturnType<Page['getByRole']> =>
  win.getByRole('region', { name: 'Settings page' }).getByRole('heading', { name, level: 1 })

test('Settings: a page per section; Forge from Home, the project’s own from a project', async () => {
  const { app, win } = await launch()
  await toHome(win)

  // From Home: Forge and Billing, landing on Forge's first page.
  await openSettings(win)
  for (const s of FORGE_SECTIONS) await expect(navItem(win, s)).toBeVisible()
  await expect(navItem(win, 'Secrets & keys')).toHaveCount(0)
  await expect(nav(win).getByTestId('settings-group')).toHaveText(['Forge', 'Billing'])
  for (const s of ['Plan', 'Usage', 'Invoices']) await expect(navItem(win, s)).toBeVisible()
  await expect(heading(win, 'AI helpers')).toBeVisible()
  // Each item is its own page.
  await navItem(win, 'Appearance').click()
  await expect(heading(win, 'Appearance')).toBeVisible()
  await expect(heading(win, 'AI helpers')).toHaveCount(0)
  await navItem(win, 'Invoices').click()
  await expect(heading(win, 'Invoices')).toBeVisible()
  await expect(heading(win, 'Appearance')).toHaveCount(0)
  await navItem(win, 'Plan').click()
  await expect(heading(win, 'Plan')).toBeVisible()
  await expect(win.getByText(/Hosting for your published sites/)).toBeVisible()
  await navItem(win, 'Accounts').click()
  await expect(heading(win, 'Accounts')).toBeVisible()
  await expect(heading(win, 'Plan')).toHaveCount(0)
  await sidebarRow(win, 'New chat').click()

  // From a project: its own group (named after it) between Forge and Billing. Settings opens on
  // the page left last (Accounts, picked above); the project's own pages are one click away.
  await openSample(win)
  await win.mouse.move(0, 0)
  await openSettings(win)
  await expect(nav(win).getByTestId('settings-group')).toHaveText([
    'Forge',
    // After the project's letter tile.
    /Sample Shop$/,
    'Billing'
  ])
  for (const s of [
    'Secrets & keys',
    'Skills',
    'Notes for the AI',
    'Permissions',
    ...FORGE_SECTIONS
  ])
    await expect(navItem(win, s)).toBeVisible()
  await expect(heading(win, 'Accounts')).toBeVisible()
  await navItem(win, 'Secrets & keys').click()
  await expect(heading(win, 'Secrets & keys')).toBeVisible()
  await expect(heading(win, 'Accounts')).toHaveCount(0)
  await navItem(win, 'Permissions').click()
  await expect(heading(win, 'Permissions')).toBeVisible()
  await expect(win.getByRole('radio', { name: /Always ask/ })).toBeVisible()
  await navItem(win, 'Appearance').click()
  await expect(heading(win, 'Appearance')).toBeVisible()
  await expect(heading(win, 'Permissions')).toHaveCount(0)

  // Search shows what matches on every page.
  const search = nav(win).getByPlaceholder('Search settings')
  await win.keyboard.press(process.platform === 'darwin' ? 'Meta+F' : 'Control+F')
  await expect(search).toBeFocused()
  await search.fill('theme')
  await expect(heading(win, 'Appearance')).toBeVisible()
  await expect(heading(win, 'Keyboard shortcuts')).toHaveCount(0)
  await search.fill('permissions')
  await expect(heading(win, 'Permissions')).toBeVisible()
  // Escape clears the search and the page comes back.
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await expect(heading(win, 'Appearance')).toBeVisible()
  await expect(heading(win, 'Permissions')).toHaveCount(0)
  await app.close()
})
