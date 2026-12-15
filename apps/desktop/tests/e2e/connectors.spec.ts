import { expect, test } from '@playwright/test'
import { launch, openSample, sidebarRow } from './launch'

test('Connectors page lists the built-in connectors with their icons and detail panels', async () => {
  const { app, win } = await launch()
  await openSample(win)

  await sidebarRow(win, 'Connectors').click()
  const rows = win.getByTestId('connector-row')
  const row = (name: string): ReturnType<typeof rows.filter> =>
    rows.filter({ has: win.locator('b', { hasText: new RegExp(`^${name}$`) }) })
  for (const name of ['Cashiar', 'Neon', 'Paystack', 'Stripe']) {
    await expect(row(name)).toBeVisible()
    await expect(row(name).getByTestId('connector-mark').locator('img')).toHaveCount(1)
  }

  await row('Cashiar').click()
  const detail = win.getByTestId('connector-detail')
  await expect(detail.getByRole('heading', { name: 'Cashiar' })).toBeVisible()
  await expect(detail.getByText('Try asking')).toBeVisible()
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/connectors.png` })

  await detail.getByRole('tab', { name: 'Features' }).click()
  await expect(detail.getByText('Asks you first').first()).toBeVisible()

  // Search narrows the lists.
  await win.getByPlaceholder('Search connectors').fill('stripe')
  await expect(row('Stripe')).toBeVisible()
  await expect(row('Cashiar')).toHaveCount(0)
  await app.close()
})
