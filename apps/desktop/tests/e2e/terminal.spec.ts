import { expect, test } from '@playwright/test'
import { launch, openSample, openToolTab } from './launch'

test('Terminal opens from "+" in the project folder, runs commands, and each is a tab', async () => {
  // A login shell loads the person's whole profile: slow on a busy machine.
  test.setTimeout(120_000)
  const { app, win } = await launch()
  await openSample(win)
  await openToolTab(win, 'Terminal')
  const row = win.getByRole('tablist', { name: 'Project tabs' })
  await expect(row.getByRole('tab', { name: 'Terminal', exact: true })).toBeVisible()
  const screen = win.getByTestId('terminal-screen')
  await expect(screen).toBeVisible()
  // Typing waits for the shell's prompt: a login shell can take a while to start.
  await expect(screen).toContainText(/\S/, { timeout: 60_000 })
  // A busy machine's shell can drop what's typed while it's still starting: type it again.
  await expect(async () => {
    await screen.click()
    await win.keyboard.type('echo hi-from-$((40 + 2))')
    await win.keyboard.press('Enter')
    await expect(screen).toContainText('hi-from-42', { timeout: 5_000 })
  }).toPass({ timeout: 45_000 })
  await win.keyboard.type('pwd')
  await win.keyboard.press('Enter')
  await expect(screen).toContainText('sample-shop')

  // ⌘J opens another terminal as its own tab in the row; closing it goes back to the first.
  await win.keyboard.press(process.platform === 'darwin' ? 'Meta+J' : 'Control+J')
  await expect(row.getByRole('tab', { name: 'Terminal 2' })).toBeVisible()
  await row.getByRole('tab', { name: 'Terminal 2' }).hover()
  await win.getByRole('button', { name: 'Close Terminal 2' }).click()
  await expect(row.getByRole('tab', { name: 'Terminal 2' })).toHaveCount(0)
  await expect(screen).toContainText('hi-from-42')
  await app.close()
})
