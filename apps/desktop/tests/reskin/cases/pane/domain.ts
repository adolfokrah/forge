import type { Case } from '../../cases'
import { openPublished } from './analytics'

/** The pane's domain frames. */
export const PANE_DOMAIN: Case[] = [
  {
    name: 'domain',
    frame: 'split-domain',
    reach: async (win, app) => {
      await openPublished(win, app)
      await win.getByRole('button', { name: /^Publish/ }).click()
      await win.getByRole('menuitem', { name: /Your own domain/ }).click()
      await win.getByText('Point it to Forge').waitFor()
    }
  }
]
