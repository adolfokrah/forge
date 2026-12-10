import { expect, test } from '@playwright/test'
import { launch, openSample, toHome } from './launch'

test('setup checks the computer, then later launches go straight to Home', async () => {
  const { app, win } = await launch()

  // First run: onboarding checks build tools and AI helpers.
  await expect(win.getByRole('heading', { name: 'Welcome to Forge' })).toBeVisible({
    timeout: 20_000
  })
  await expect(win.getByText('Git', { exact: true })).toBeVisible({ timeout: 15_000 })
  await expect(win.getByText('Node.js', { exact: true })).toBeVisible()
  await expect(win.getByText('Claude', { exact: true })).toBeVisible({ timeout: 15_000 })
  await expect(win.getByText('ChatGPT (Codex)', { exact: true })).toBeVisible()
  if (process.env.FORGE_SCREENSHOT) await win.screenshot({ path: process.env.FORGE_SCREENSHOT })

  // When everything is ready, Continue goes to Home and is remembered.
  const cont = win.getByRole('button', { name: /Continue/ })
  await expect(cont).toBeEnabled({ timeout: 15_000 })
  await cont.click()
  await win.reload()
  await expect(win.getByRole('heading', { name: 'What do you want to build?' })).toBeVisible({
    timeout: 15_000
  })
  await app.close()
})

test('GitHub: connect from Home and the project tab bar', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await expect(win.getByText('Open from GitHub')).toBeVisible()

  // Opening a project shows Connect / Save to GitHub / the sync pill in the tab bar.
  await openSample(win)
  await expect(
    win.getByRole('button', { name: /Connect GitHub|Save to GitHub/ }).or(win.locator('.sync-pill'))
  ).toBeVisible({ timeout: 15_000 })
  if (process.env.FORGE_SCREENSHOT) await win.screenshot({ path: process.env.FORGE_SCREENSHOT })
  await app.close()
})
