import { openSample, sidebarRow } from '../../../e2e/launch'
import type { Case } from '../../cases'

/** The pane's connectors frames: Connectors as a full page from the sidebar. */
export const PANE_CONNECTORS: Case[] = [
  {
    name: 'connectors',
    frame: 'split-connectors',
    reach: async (win) => {
      await openSample(win)
      await sidebarRow(win, 'Connectors').click()
      await win.getByTestId('connector-detail').waitFor()
    }
  }
]
