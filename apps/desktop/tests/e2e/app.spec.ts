import { _electron as electron, expect, test } from '@playwright/test'

test('setup checks the Mac, then later launches go straight to Home', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()

  // First run: onboarding checks build tools and AI helpers.
  await win.evaluate(() => localStorage.removeItem('forge.onboarded'))
  await win.reload()
  await expect(win.getByRole('heading', { name: 'Welcome to Forge' })).toBeVisible()
  await expect(win.getByText('Git', { exact: true })).toBeVisible({ timeout: 15_000 })
  await expect(win.getByText('Node.js', { exact: true })).toBeVisible()
  await expect(win.getByText('Claude Code', { exact: true })).toBeVisible({ timeout: 15_000 })
  await expect(win.getByText('Codex', { exact: true })).toBeVisible()
  if (process.env.FORGE_SCREENSHOT) await win.screenshot({ path: process.env.FORGE_SCREENSHOT })

  // When everything is ready, Continue goes to Home and is remembered.
  const cont = win.getByRole('button', { name: /Continue/ })
  if (await cont.isEnabled({ timeout: 15_000 })) {
    await cont.click()
    await win.reload()
    await expect(win.getByRole('heading', { name: 'What do you want to build?' })).toBeVisible({
      timeout: 15_000
    })
  }
  await app.close()
})

test('GitHub: connect from Home and the project tab bar', async () => {
  test.skip(!!process.env.CI, 'needs a set-up machine: a signed-in AI helper and a recent project')
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  await win.evaluate(() => localStorage.setItem('forge.onboarded', '1'))
  await win.reload()
  await expect(win.getByRole('heading', { name: 'What do you want to build?' })).toBeVisible({
    timeout: 15_000
  })
  await expect(win.getByText('Open from GitHub')).toBeVisible()

  // Opening a project shows Connect / Save to GitHub / the sync pill in the tab bar.
  const recent = win.locator('.recent-row').first()
  if (await recent.count()) {
    await recent.click()
    await expect(
      win
        .getByRole('button', { name: /Connect GitHub|Save to GitHub/ })
        .or(win.locator('.sync-pill'))
    ).toBeVisible({ timeout: 15_000 })
    if (process.env.FORGE_SCREENSHOT) await win.screenshot({ path: process.env.FORGE_SCREENSHOT })
  }
  await app.close()
})
