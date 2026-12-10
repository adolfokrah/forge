import { expect, test } from '@playwright/test'
import { launch, openSample, toHome } from './launch'

const FORGE_SECTIONS = [
  'AI helpers',
  'Accounts',
  'Hosting & domains',
  'Appearance',
  'Projects',
  'Keyboard shortcuts'
]

test('one Settings page: Forge from Home, the project first from a project', async () => {
  const { app, win } = await launch()
  await toHome(win)

  // From Home: only Forge's sections.
  await win.getByTitle(/^Settings/).click()
  const nav = win.getByRole('navigation', { name: 'Settings sections' })
  for (const s of FORGE_SECTIONS) await expect(nav.getByText(s, { exact: true })).toBeVisible()
  await expect(nav.getByText('Secrets & keys')).toHaveCount(0)
  // From Home: Forge and Billing only, landing on Forge.
  const groups = nav.locator('.settings-group')
  await expect(groups).toHaveText(['Forge', 'Billing'])
  for (const s of ['Plan', 'Usage', 'Invoices'])
    await expect(nav.getByText(s, { exact: true })).toBeVisible()
  const page = win.locator('.settings-main')
  await expect(page.getByRole('heading', { name: 'AI helpers' })).toBeVisible()
  // Forge is one page: clicking an item scrolls to it.
  await nav.getByText('Appearance', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Appearance' })).toBeInViewport()
  await expect(page.getByRole('heading', { name: 'AI helpers' })).toHaveCount(1)
  // Each Billing item is its own page.
  await nav.getByText('Invoices', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Billing › Invoices' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Appearance' })).toHaveCount(0)
  await expect(page.getByText(/Plans are for hosting/)).toHaveCount(0)
  await nav.getByText('Plan', { exact: true }).click()
  await expect(page.getByText(/Plans are for hosting your published sites/)).toBeVisible()
  await nav.getByText('Accounts', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Accounts' })).toBeInViewport()
  await expect(page.getByRole('heading', { name: 'Billing › Plan' })).toHaveCount(0)
  await win
    .getByTitle('All projects')
    .or(win.getByRole('button', { name: /Back/ }))
    .first()
    .click()

  // From a project: Website (its own settings) first and opened, then Forge, then Billing.
  await openSample(win)
  await win.mouse.move(0, 0)
  await win.getByTitle(/^Settings/).click()
  await expect(nav.locator('.settings-group')).toHaveText(['Website', 'Forge', 'Billing'])
  const rows = nav.locator('.row')
  await expect(rows.first()).toContainText('Secrets & keys')
  for (const s of ['Skills', 'Notes for the AI', 'Permissions', ...FORGE_SECTIONS])
    await expect(nav.getByText(s, { exact: true })).toBeVisible()
  const main = win.locator('.settings-main')
  await expect(main.getByRole('heading', { name: 'Permissions' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'AI helpers' })).toHaveCount(0)
  await nav.getByText('Appearance', { exact: true }).click()
  await expect(main.getByRole('heading', { name: 'Appearance' })).toBeInViewport()
  await expect(main.getByRole('heading', { name: 'Permissions' })).toHaveCount(0)

  // Search shows what matches on every page, grouped by page.
  const search = nav.getByPlaceholder('Search settings')
  await win.keyboard.press(process.platform === 'darwin' ? 'Meta+F' : 'Control+F')
  await expect(search).toBeFocused()
  await search.fill('theme')
  await expect(main.getByRole('heading', { name: 'Appearance' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Keyboard shortcuts' })).toHaveCount(0)
  // Escape clears the search and the page comes back.
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await app.close()
})
