import { expect } from '@playwright/test'
import { openSample } from '../../../e2e/launch'
import type { Case } from '../../cases'
import { changeSampleFile } from './sample-edits'

/** The pane's Code frames. */
export const PANE_CODE: Case[] = [
  {
    name: 'code',
    frame: 'split-code',
    reach: async (win, app) => {
      await openSample(win)
      // A saved version, then a change after it, so the editor has lines to mark.
      await changeSampleFile(app, 'src/routes/index.tsx')
      await win.getByRole('tab', { name: 'Code' }).click()
      await win.getByTitle('src/routes', { exact: true }).click()
      await win.getByTitle('src/routes/index.tsx', { exact: true }).click()
      await expect(win.locator('.monaco-editor').first()).toBeVisible({ timeout: 15_000 })
      await win.waitForTimeout(1500)
    }
  }
]
