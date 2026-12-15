import { toHome } from '../../e2e/launch'
import type { Case } from '../cases'

/** Home: the welcome page beside the sidebar. */
export const HOME: Case[] = [{ name: 'home', frame: 'split-empty', reach: (win) => toHome(win) }]
