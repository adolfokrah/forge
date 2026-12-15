import { expect, test } from '@playwright/test'
import { launch, toHome } from './launch'

// Home's "what to create": a website or web app (the default), Motion (videos) or a mobile
// app, which isn't ready yet. Choosing Motion swaps the starters and the box's example.
// (Nothing is sent: sending would start a real AI turn.)

test('Home offers a website, Motion, or a mobile app that is coming soon', async () => {
  const { app, win } = await launch()
  try {
    await toHome(win)
    const picker = win.getByRole('radiogroup', { name: 'What to create' })
    await expect(picker).toBeVisible()
    await expect(picker.getByRole('radio', { name: /Website or web app/ })).toBeChecked()
    await expect(picker.getByRole('radio', { name: /Mobile app \(coming soon\)/ })).toBeDisabled()

    await picker.getByRole('radio', { name: /^Motion/ }).click()
    const box = win.getByPlaceholder(/launch video/)
    await expect(box).toBeVisible()
    await win
      .getByRole('button', { name: /launch film/i })
      .first()
      .click()
    await expect(box).toHaveValue(/launch video/)
    await expect(win.getByRole('button', { name: 'Make the video' })).toBeVisible()
  } finally {
    await app.close()
  }
})
