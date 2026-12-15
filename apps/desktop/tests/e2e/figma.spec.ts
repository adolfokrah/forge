import { _electron as electron, expect, test } from '@playwright/test'

// Live: FORGE_FIG_SAMPLE=/path/file.fig FORGE_LIVE=1. Picks a screen from a real
// .fig and checks the AI reads the design bundle (without changing files).
test.skip(!process.env.FORGE_LIVE || !process.env.FORGE_FIG_SAMPLE, 'live run with a .fig sample')
test.setTimeout(8 * 60_000)

test('attach screens from a .fig file', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  // Stand in for the macOS file dialog.
  await app.evaluate(({ dialog }, file) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [file] })) as never
  }, process.env.FORGE_FIG_SAMPLE!)
  await win.evaluate(() => {
    localStorage.setItem('forge.onboarded', '1')
    localStorage.setItem('forge.toured', '1')
    localStorage.setItem(
      'forge.model',
      JSON.stringify({ state: { selectedId: 'sonnet' }, version: 0 })
    )
    localStorage.setItem(
      'forge.composer',
      JSON.stringify({ state: { effort: 'low', planFirst: false }, version: 0 })
    )
  })
  await win.reload()
  await win.getByTestId('recent-project').filter({ hasText: 'Smoke Test' }).first().click()
  await win.getByTitle('New chat').click()

  await win.getByTitle('Attach').click()
  await win.getByRole('menuitem', { name: /Figma design/ }).click()
  await win.getByRole('menuitem', { name: 'Choose .fig file…' }).click()
  const picker = win.getByRole('dialog')
  await picker.getByPlaceholder(/Search/).fill('home')
  const screen = picker.getByTestId('figma-screen').filter({ hasText: 'Home Page' }).first()
  await expect(screen.locator('img')).toBeVisible({ timeout: 60_000 })
  await screen.click()
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/figma-picker.png` })
  await picker.getByRole('button', { name: /^Attach/ }).click()
  await expect(win.getByTestId('attachment-chip').filter({ hasText: 'Home Page' })).toBeVisible()

  const box = win.getByTestId('chat-input')
  await box.fill(
    'Look at the attached Figma screen and list its main sections in one short list. Do not change any files.'
  )
  await box.press('Enter')
  await expect(win.getByTitle('Send (Enter)')).toBeVisible({ timeout: 5 * 60_000 })
  const reply = win.getByTestId('chat-message').last()
  await expect(reply).toContainText(/footer/i)
  await expect(reply).toContainText(/quote|testimonial/i)
  if (process.env.FORGE_SHOTS)
    await win.screenshot({ path: `${process.env.FORGE_SHOTS}/figma-reply.png` })
  await app.close()
})
