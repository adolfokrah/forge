import { openSample } from '../../e2e/launch'
import type { Case } from '../cases'

/** The project: chat beside the right pane and its tabs. */
export const PANE: Case[] = [
  { name: 'project', frame: 'split-browser', reach: (win) => openSample(win) }
]
