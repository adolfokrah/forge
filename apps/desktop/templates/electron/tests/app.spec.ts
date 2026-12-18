import { expect, test } from '@playwright/test'
import { launch } from './launch'

test('the app opens its window, with the bridge to the main process', async () => {
  const { app, win } = await launch()
  try {
    await expect(win.getByText('Your app will appear here.')).toBeVisible()
    // The preload's window.api reached the page.
    expect(await win.evaluate(() => window.api?.platform)).toBe(process.platform)
    // Code can run in the main process too (files saved, menus built, settings stored).
    expect(await app.evaluate(({ app }) => app.isReady())).toBe(true)
  } finally {
    await app.close()
  }
})
