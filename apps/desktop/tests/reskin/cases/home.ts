import { expect } from '@playwright/test'
import { openSample, toHome } from '../../e2e/launch'
import type { Case } from '../cases'

/** Home, the window overlays on it (palette, AI accounts) and the welcome tour. */
export const HOME: Case[] = [
  {
    name: 'home-empty',
    frame: 'split-empty',
    reach: async (win) => {
      await toHome(win)
      // The e2e sample project goes, so Home shows its first-run state.
      await win.evaluate(async () => {
        const r = await window.forge.projects.list()
        if (r.success) for (const p of r.data) await window.forge.projects.remove(p.id)
      })
      await win.reload()
      await expect(win.getByText('No projects yet')).toBeVisible({ timeout: 20_000 })
      // The frame shows the "where your project files are kept" menu open.
      await win.getByTitle('Where your project files are kept').click()
    }
  },
  { name: 'home', frame: 'split-home', reach: (win) => toHome(win) },
  {
    name: 'palette',
    frame: 'split-palette',
    reach: async (win) => {
      await openSample(win)
      await win.keyboard.press('ControlOrMeta+k')
      await win.keyboard.type('the')
    }
  },
  {
    name: 'account',
    frame: 'split-account',
    reach: async (win) => {
      await openSample(win)
      await win.getByTitle('AI accounts').click()
    }
  },
  {
    name: 'tour',
    frame: 'dlg-tour',
    reach: async (win) => {
      await toHome(win, { tour: true })
      await expect(win.getByRole('dialog')).toBeVisible()
    }
  }
]
