import { expect, test } from '@playwright/test'
import { launch, openSample, SAMPLE, toHome } from './launch'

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
  // Billing has its own group, one page per item.
  await expect(nav.locator('.settings-group').last()).toHaveText('Billing')
  for (const s of ['Plan', 'Usage', 'Invoices'])
    await expect(nav.getByText(s, { exact: true })).toBeVisible()
  // Forge's settings are one page; each Billing item is a page of its own.
  const page = win.locator('.settings-main')
  await nav.getByText('Appearance', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Appearance' })).toBeInViewport()
  await expect(page.getByRole('heading', { name: 'AI helpers' })).toHaveCount(1)
  await nav.getByText('Invoices', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Billing › Invoices' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Appearance' })).toHaveCount(0)
  await nav.getByText('Accounts', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Accounts' })).toBeInViewport()
  await expect(page.getByRole('heading', { name: 'Billing › Invoices' })).toHaveCount(0)
  await win
    .getByTitle('All projects')
    .or(win.getByRole('button', { name: /Back/ }))
    .first()
    .click()

  // From a project: its sections come first, under its name, then Forge's.
  await openSample(win)
  await win.mouse.move(0, 0)
  await win.getByTitle(/^Settings/).click()
  const labels = nav.locator('.settings-group')
  await expect(labels.first()).toHaveText(SAMPLE)
  await expect(labels.nth(1)).toHaveText('Forge')
  const rows = nav.locator('.row')
  await expect(rows.first()).toContainText('Secrets & keys')
  for (const s of ['Skills', 'Notes for the AI', 'Permissions', ...FORGE_SECTIONS])
    await expect(nav.getByText(s, { exact: true })).toBeVisible()

  // Search narrows the page to what matches.
  const main = win.locator('.settings-main')
  await win.getByPlaceholder('Search settings').fill('theme')
  await expect(main.getByRole('heading', { name: 'Appearance' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Keyboard shortcuts' })).toHaveCount(0)
  await app.close()
})
