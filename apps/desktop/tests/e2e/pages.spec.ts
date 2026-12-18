import { expect, test, type Page } from '@playwright/test'
import { launch, openSample, openSettings, openToolTab, sidebarRow, toHome } from './launch'

// Every page of the app opens without crashing: Home, Projects, each Settings page, the
// project's tabs and Connectors (with each connector's page). A crash shows up as a page
// error (an uncaught exception or a React render error).

/** Collects the page's uncaught errors from now on. */
function watchErrors(win: Page): string[] {
  const errors: string[] = []
  win.on('pageerror', (e) => errors.push(e.message))
  return errors
}

test('Home, Projects and every Settings page open without a crash', async () => {
  test.setTimeout(120_000)
  const { app, win } = await launch()
  const errors = watchErrors(win)
  await toHome(win)
  await sidebarRow(win, 'Projects').click()
  await expect(win.getByRole('heading', { name: 'Projects' })).toBeVisible()
  // The project's own Settings pages too: open it first.
  await openSample(win)
  await openSettings(win)
  const nav = win.getByRole('navigation', { name: 'Settings sections' })
  const pages = nav.getByRole('button')
  await expect(pages.first()).toBeVisible()
  const count = await pages.count()
  expect(count).toBeGreaterThan(8)
  for (let i = 0; i < count; i++) {
    const page = pages.nth(i)
    const name = (await page.innerText()).trim()
    await page.click()
    await win.waitForTimeout(300)
    expect(errors, `Settings › ${name}`).toEqual([])
    await expect(nav).toBeVisible()
  }
  await app.close()
})

test("a project's tabs and Connectors open without a crash", async () => {
  test.setTimeout(180_000)
  const { app, win } = await launch()
  const errors = watchErrors(win)
  await openSample(win)
  for (const label of ['Browser tab', 'Terminal', 'Code', 'History', 'Design', 'Motion']) {
    await openToolTab(win, label)
    await win.waitForTimeout(500)
    expect(errors, `Tab: ${label}`).toEqual([])
  }
  await sidebarRow(win, 'Connectors').click()
  const rows = win.getByTestId('connector-row')
  await expect(rows.first()).toBeVisible()
  const count = await rows.count()
  for (let i = 0; i < count; i++) {
    await rows.nth(i).click()
    await expect(win.getByTestId('connector-detail')).toBeVisible()
    expect(errors, `Connector ${i + 1}`).toEqual([])
    await win.keyboard.press('Escape')
    // Back to the list, however the page was left.
    if (!(await rows.first().isVisible())) await sidebarRow(win, 'Connectors').click()
  }
  await app.close()
})
