import { expect, test } from '@playwright/test'
import { launch, openSample, toHome } from './launch'

test('setup checks the computer, shows the tour once, then later launches go straight to Home', async () => {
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

  // When everything is ready, Continue goes Home with the welcome tour on top (once), and is remembered.
  const cont = win.getByRole('button', { name: /Continue/ })
  await expect(cont).toBeEnabled({ timeout: 15_000 })
  await cont.click()
  const tour = win.getByRole('dialog')
  await expect(tour.getByRole('heading', { name: 'A quick look at Forge' })).toBeVisible()
  await expect(tour.getByRole('tab', { name: /Websites and web apps/ })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  await tour.getByRole('tab', { name: /Design/ }).click()
  await expect(tour.getByRole('tab', { name: /Design/ })).toHaveAttribute('aria-selected', 'true')
  await tour.getByRole('button', { name: 'Next' }).click()
  await expect(tour.getByRole('tab', { name: /Motion/ })).toHaveAttribute('aria-selected', 'true')
  await tour.getByRole('tab', { name: /Mobile apps/ }).click()
  await expect(tour.getByRole('tab', { name: /Mobile apps/ })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  await tour.getByRole('button', { name: /Start building/ }).click()
  await expect(tour).toBeHidden()
  await expect(win.getByRole('heading', { name: /what do you want to build/i })).toBeVisible()
  await win.reload()
  await expect(win.getByRole('heading', { name: /what do you want to build/i })).toBeVisible({
    timeout: 15_000
  })
  await app.close()
})

test('someone set up before the tour sees it once at their next launch', async () => {
  const { app, win } = await launch()
  await toHome(win, { tour: true })
  const tour = win.getByRole('dialog')
  await expect(tour.getByRole('heading', { name: 'A quick look at Forge' })).toBeVisible({
    timeout: 15_000
  })
  // Closing it (the × or Esc) counts as seen, like finishing it.
  await win.keyboard.press('Escape')
  await expect(tour).toBeHidden()
  await win.reload()
  await expect(win.getByRole('heading', { name: /what do you want to build/i })).toBeVisible({
    timeout: 15_000
  })
  await expect(win.getByRole('dialog')).toBeHidden()
  await app.close()
})

test('GitHub: connect from Home and the project tab bar', async () => {
  const { app, win } = await launch()
  await toHome(win)
  // The GitHub choice lives in the prompt box's "where your project files are kept" menu.
  const source = win.getByTitle('Where your project files are kept')
  await expect(source).toBeVisible()
  await source.click()
  await expect(win.getByRole('option', { name: /Local folder/ })).toBeVisible()
  await expect(win.getByRole('option', { name: /GitHub repository/ })).toBeVisible()
  await win.keyboard.press('Escape')

  // Opening a project shows Save in the pane's tab row; its menu connects GitHub.
  await openSample(win)
  await win.getByRole('button', { name: /^Save/ }).click()
  await expect(win.getByRole('menuitem', { name: /Connect GitHub|Save to GitHub/ })).toBeVisible({
    timeout: 15_000
  })
  if (process.env.FORGE_SCREENSHOT) await win.screenshot({ path: process.env.FORGE_SCREENSHOT })
  await app.close()
})
