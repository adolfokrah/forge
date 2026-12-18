import { expect, test } from '@playwright/test'
import { launch, SAMPLE, toHome } from './launch'

// Home's "what to create": a website or web app (the default), Motion (videos), a mobile
// app or a desktop app. Choosing Motion swaps the box's example. Under the box: the recent projects.
// (Nothing is sent: sending would start a real AI turn.)

test('Home offers a website, Motion, a mobile app or a desktop app', async () => {
  const { app, win } = await launch()
  try {
    await toHome(win)
    const picker = win.getByRole('radiogroup', { name: 'What to create' })
    await expect(picker).toBeVisible()
    await expect(picker.getByRole('radio', { name: /Website or web app/ })).toBeChecked()
    await expect(picker.getByRole('radio', { name: /^Mobile app/ })).toBeEnabled()

    // A desktop app (Electron, in its own window) has its own starters and example.
    await picker.getByRole('radio', { name: /^Desktop app/ }).click()
    await expect(win.getByPlaceholder(/notes app for my computer/)).toBeVisible()
    await expect(picker.getByRole('radio', { name: /^Desktop app/ })).toBeChecked()

    await picker.getByRole('radio', { name: /^Motion/ }).click()
    const box = win.getByPlaceholder(/launch video/)
    await expect(box).toBeVisible()
    await expect(win.getByRole('button', { name: 'Make the video' })).toBeVisible()

    // Recent projects, as a list that opens them.
    const recent = win.getByRole('region', { name: 'Recent projects' })
    await recent.getByTestId('project-card').filter({ hasText: SAMPLE }).click()
    await expect(win.getByRole('button', { name: 'Show panel' })).toBeVisible({ timeout: 15_000 })
  } finally {
    await app.close()
  }
})
