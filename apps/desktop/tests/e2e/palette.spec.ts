import { expect, test } from '@playwright/test'
import { launch, openSample } from './launch'

test('command palette: sidebar search and Cmd+K run real commands', async () => {
  const { app, win } = await launch()
  await openSample(win)

  await win.getByRole('button', { name: 'Search (⌘K)' }).click()
  const palette = win.getByRole('dialog', { name: 'Command palette' })
  await expect(palette).toBeVisible()
  await palette.getByRole('combobox').fill('conn')
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/palette.png` })
  await palette.getByRole('combobox').press('Enter')
  await expect(palette).toBeHidden()
  await expect(win.getByRole('tab', { name: /Connectors/ })).toBeVisible()

  await win.keyboard.press(process.platform === 'darwin' ? 'Meta+K' : 'Control+K')
  await expect(palette).toBeVisible()
  await palette.getByRole('combobox').fill('view code')
  await palette.getByRole('combobox').press('Enter')
  await expect(win.getByRole('tab', { name: 'Code' })).toHaveAttribute('aria-selected', 'true')
  await app.close()
})
