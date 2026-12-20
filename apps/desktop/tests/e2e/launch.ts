import {
  _electron as electron,
  expect,
  type ElectronApplication,
  type Page
} from '@playwright/test'
import { mkdtempSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

// Forge's end-to-end mode (src/main/lib/e2e.ts): a fresh data folder per launch, a
// signed-in AI helper without running one, and a sample project. No real data is touched.

export const SAMPLE = 'Sample Shop'

export async function launch(): Promise<{ app: ElectronApplication; win: Page; home: string }> {
  const home = mkdtempSync(join(tmpdir(), 'forge-e2e-'))
  const app = await electron.launch({
    // FORGE_E2E_APP: a copy built elsewhere (electron-vite build --outDir), so tests can run
    // while a dev app is using out/.
    args: [process.env.FORGE_E2E_APP ?? '.'],
    env: { ...process.env, FORGE_E2E: '1', FORGE_E2E_HOME: home }
  })
  const win = await app.firstWindow()
  // The app's own default size, whatever the screen: the board lays frames out by the pane's
  // width, so a narrower window (a small CI screen) moves frames under the chat.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setContentSize(1440, 900)
  )
  return { app, win, home }
}

/**
 * Past setup to Home (setup is remembered in local storage, like a real second launch).
 * The welcome tour counts as seen too, unless `tour` asks to see it.
 */
export async function toHome(win: Page, { tour = false } = {}): Promise<void> {
  await win.evaluate((seen) => {
    localStorage.setItem('forge.onboarded', '1')
    if (seen) localStorage.setItem('forge.toured', '1')
  }, !tour)
  await win.reload()
  // The tour is a modal dialog, so Home behind it is hidden from the accessibility tree.
  await expect(
    win.getByRole('heading', { name: /what do you want to build/i, includeHidden: tour }).first()
  ).toBeVisible({ timeout: 20_000 })
}

/** Opens a project from the Projects page (the sidebar's Projects). */
export async function openProject(win: Page, name: string): Promise<void> {
  await sidebarRow(win, 'Projects').click()
  await win.getByTestId('project-card').filter({ hasText: name }).first().click()
}

/**
 * Opens the sample project from the Projects page, and its pane with a browser tab (a
 * project opens with the chat alone; its app isn't running, so there's no site tab yet).
 */
export async function openSample(win: Page): Promise<void> {
  await toHome(win)
  await openProject(win, SAMPLE)
  await showTabs(win)
  // A project opens on Design, so the pane already has a tab: add a browser tab from the "+" menu.
  // (A pane with nothing open lists the tabs to open instead.)
  const browserTab = win.getByRole('tab', { name: 'New tab' })
  if (!(await browserTab.isVisible())) {
    const list = win.getByRole('navigation', { name: 'Open a tab' })
    if (await list.isVisible()) await openFromEmptyPane(win, 'Browser tab')
    else {
      await win.locator('[aria-label="New tab"][data-slot="dropdown-menu-trigger"]').click()
      await win.getByRole('menuitem', { name: 'Browser tab' }).click()
    }
  }
  await expect(browserTab).toBeVisible({ timeout: 15_000 })
}

/** Opens a tab from the list an empty pane shows. */
export async function openFromEmptyPane(win: Page, label: string): Promise<void> {
  await win
    .getByRole('navigation', { name: 'Open a tab' })
    .getByRole('button', { name: label })
    .click()
}

/** Opens the project's pane (its tabs) from the chat's header. */
export async function showTabs(win: Page): Promise<void> {
  await win.getByRole('button', { name: 'Show panel' }).click()
}

/** The sample project's folder (the starter is named after the project). */
export const sampleDir = (home: string): string => join(home, 'projects', 'sample-shop')

/** Shows a tool tab (Design, Motion…): from the row when it's open, else from the "+" menu. */
export async function openToolTab(win: Page, label: string): Promise<void> {
  const open = win.getByRole('tab', { name: label, exact: true })
  if (await open.count()) return open.click()
  // The row's "+" (a browser tab can be called "New tab" too).
  await win.locator('[aria-label="New tab"][data-slot="dropdown-menu-trigger"]').click()
  await win.getByRole('menuitem', { name: label }).click()
}

/** A row in the window's sidebar (New chat, Connectors, a project, All projects…). */
export const sidebarRow = (win: Page, text: string | RegExp): ReturnType<Page['locator']> =>
  win.locator('[data-sidebar="menu-button"]', { hasText: text }).first()

/** Opens Settings the way a person does: AI accounts at the bottom of the sidebar, then Settings. */
export async function openSettings(win: Page): Promise<void> {
  await win.getByTitle('AI accounts').click()
  await win
    .getByTestId('account-menu')
    .getByRole('button', { name: /^Settings/ })
    .click()
}
