import { expect } from '@playwright/test'
import { openSample } from '../../../e2e/launch'
import type { Case } from '../../cases'
import { changeSampleFile } from './sample-edits'

/** The pane's History frames. */
export const PANE_HISTORY: Case[] = [
  {
    name: 'history',
    frame: 'split-history',
    reach: async (win, app) => {
      await openSample(win)
      await changeSampleFile(app, 'src/routes/index.tsx', 'Made the heading calmer')
      await changeSampleFile(app, 'src/styles.css', 'Tidied the styles')
      await win.getByRole('tab', { name: /^History/ }).click()
      await expect(win.getByText('Made the heading calmer').first()).toBeVisible({
        timeout: 10_000
      })
      // The older version, as in the frame (the newest is the current one).
      await win.getByRole('button', { name: /Made the heading calmer/ }).click()
    }
  }
]
