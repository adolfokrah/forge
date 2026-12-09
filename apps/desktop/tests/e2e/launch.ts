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
    args: ['.'],
    env: { ...process.env, FORGE_E2E: '1', FORGE_E2E_HOME: home }
  })
  const win = await app.firstWindow()
  return { app, win, home }
}

/** Past setup to Home (setup is remembered in local storage, like a real second launch). */
export async function toHome(win: Page): Promise<void> {
  await win.evaluate(() => localStorage.setItem('forge.onboarded', '1'))
  await win.reload()
  await expect(win.getByRole('heading', { name: 'What do you want to build?' })).toBeVisible({
    timeout: 20_000
  })
}

/** Opens the sample project from Home's recent list. */
export async function openSample(win: Page): Promise<void> {
  await toHome(win)
  await win.locator('.recent-row', { hasText: SAMPLE }).click()
  await expect(win.getByRole('tab', { name: /^Preview/ })).toBeVisible({ timeout: 15_000 })
}

/** The sample project's folder (the starter is named after the project). */
export const sampleDir = (home: string): string => join(home, 'projects', 'sample-shop')
