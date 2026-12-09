import { _electron as electron, expect, test } from '@playwright/test'

test.skip(!!process.env.CI, 'needs a set-up machine: a signed-in AI helper and a recent project')

test('Connectors tab lists the built-in connectors with their detail pages', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  await win.evaluate(() => localStorage.setItem('forge.onboarded', '1'))
  await win.reload()
  const recent = win.locator('.recent-row').first()
  await expect(recent).toBeVisible({ timeout: 15_000 })
  await recent.click()

  await win.getByTitle(/^Connectors/).click()
  const side = win.locator('.cx-side')
  for (const name of ['Cashiar', 'Neon', 'Sign-in'])
    await expect(side.locator('.cx-row b', { hasText: new RegExp(`^${name}$`) })).toBeVisible()

  await side.locator('.cx-row', { hasText: 'Cashiar' }).click()
  const detail = win.locator('.cx-detail-wrap')
  await expect(detail.getByRole('heading', { name: 'Cashiar' })).toBeVisible()
  await expect(detail.getByText('Try asking')).toBeVisible()
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/connectors.png` })

  await detail.getByText('Features', { exact: true }).click()
  await expect(detail.getByText('Asks you first')).toBeVisible()

  // Search replaces the sections with a flat list, like VS Code.
  await win.getByPlaceholder('Search connectors').fill('upload')
  await expect(side.locator('.cx-row')).toHaveCount(1)
  await expect(side.locator('.cx-row b', { hasText: /^Neon$/ })).toBeVisible()
  await app.close()
})
