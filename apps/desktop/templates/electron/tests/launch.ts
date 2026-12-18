import { _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { mkdtempSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

/** Opens the built app with a fresh data folder; close it with `app.close()`. */
export async function launch(): Promise<{ app: ElectronApplication; win: Page }> {
  const app = await electron.launch({
    args: ['out-test/main/index.js'],
    env: { ...process.env, APP_TEST_DATA: mkdtempSync(join(tmpdir(), 'app-test-')) }
  })
  const win = await app.firstWindow()
  await win.waitForLoadState('domcontentloaded')
  return { app, win }
}
