import { _electron as electron, expect, test } from '@playwright/test'

test.skip(!!process.env.CI, 'needs a set-up machine: a signed-in AI helper and a recent project')

test('command palette: title bar search and Cmd+K run real commands', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  await win.evaluate(() => localStorage.setItem('forge.onboarded', '1'))
  await win.reload()
  const recent = win.locator('.recent-row').first()
  await expect(recent).toBeVisible({ timeout: 15_000 })
  await recent.click()

  await win.locator('button.command-center').click()
  const palette = win.getByRole('dialog', { name: 'Command palette' })
  await expect(palette).toBeVisible()
  await palette.getByRole('textbox').fill('conn')
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/palette.png` })
  await palette.getByRole('textbox').press('Enter')
  await expect(palette).toBeHidden()
  await expect(win.getByRole('tab', { name: /Connectors/ })).toBeVisible()

  await win.keyboard.press('Meta+K')
  await expect(palette).toBeVisible()
  await palette.getByRole('textbox').fill('view code')
  await palette.getByRole('textbox').press('Enter')
  await expect(win.getByRole('tab', { name: 'Code' })).toHaveAttribute('aria-selected', 'true')
  await app.close()
})
