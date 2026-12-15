import { openSample } from '../../e2e/launch'
import type { Case } from '../cases'
import { fakeWorkingProject } from './pane/fake'
import { PANE_CODE } from './pane/code'
import { PANE_HISTORY } from './pane/history'
import { PANE_LOGS } from './pane/logs'
import { PANE_ANALYTICS } from './pane/analytics'
import { PANE_DOMAIN } from './pane/domain'
import { PANE_NEON } from './pane/neon'
import { PANE_CONNECTORS } from './pane/connectors'

/** The project: chat beside the right pane and its tabs (one file per tab under pane/). */
export const PANE: Case[] = [
  {
    name: 'project',
    frame: 'split-browser',
    reach: async (win, app) => {
      await fakeWorkingProject(app)
      await openSample(win)
    }
  },
  {
    name: 'save-menu',
    frame: 'split-github',
    reach: async (win, app) => {
      await fakeWorkingProject(app)
      await openSample(win)
      await win.getByRole('button', { name: /^Save/ }).click()
    }
  },
  {
    name: 'publish-menu',
    frame: 'split-publish',
    reach: async (win, app) => {
      await fakeWorkingProject(app)
      await openSample(win)
      await win.getByRole('button', { name: /^Publish/ }).click()
    }
  },
  {
    name: 'annotate',
    frame: 'split-annotate',
    reach: async (win, app) => {
      await fakeWorkingProject(app)
      await openSample(win)
      await win.getByRole('button', { name: 'Annotate' }).click()
    }
  },
  ...PANE_CODE,
  ...PANE_HISTORY,
  ...PANE_LOGS,
  ...PANE_ANALYTICS,
  ...PANE_DOMAIN,
  ...PANE_NEON,
  ...PANE_CONNECTORS
]
