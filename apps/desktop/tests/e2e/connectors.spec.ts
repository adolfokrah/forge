import { expect, test } from '@playwright/test'
import { launch, openSample, sidebarRow } from './launch'

test('Connectors tab lists the built-in connectors with their icons and detail pages', async () => {
  const { app, win } = await launch()
  await openSample(win)

  await sidebarRow(win, 'Connectors').click()
  const side = win.locator('.cx-side')
  for (const name of ['Cashiar', 'Neon', 'Paystack', 'Stripe']) {
    const row = side.locator('.cx-row', {
      has: win.locator('b', { hasText: new RegExp(`^${name}$`) })
    })
    await expect(row).toBeVisible()
    await expect(row.locator('.cx-mark img')).toHaveCount(1)
  }

  await side.locator('.cx-row', { hasText: 'Cashiar' }).click()
  const detail = win.locator('.cx-detail-wrap')
  await expect(detail.getByRole('heading', { name: 'Cashiar' })).toBeVisible()
  await expect(detail.getByText('Try asking')).toBeVisible()
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/connectors.png` })

  await detail.getByText('Features', { exact: true }).click()
  await expect(detail.getByText('Asks you first')).toBeVisible()

  // Search replaces the sections with a flat list, like VS Code.
  await win.getByPlaceholder('Search connectors').fill('stripe')
  await expect(side.locator('.cx-row b', { hasText: /^Stripe$/ })).toBeVisible()
  await expect(side.locator('.cx-row b', { hasText: /^Cashiar$/ })).toHaveCount(0)
  await app.close()
})
