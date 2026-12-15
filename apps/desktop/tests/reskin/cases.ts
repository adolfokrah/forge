import type { ElectronApplication, Page } from '@playwright/test'
import { SHELL } from './cases/shell'
import { HOME } from './cases/home'
import { CHAT } from './cases/chat'
import { PANE } from './cases/pane'
import { SETTINGS } from './cases/settings'
import { DIALOGS } from './cases/dialogs'
import { ARTIFACTS } from './cases/artifacts'

/** One screen to compare: the design frame and how to reach the same screen in the app. */
export interface Case {
  name: string
  /** The frame's file name in the design board's frames folder, without .html. */
  frame: string
  /** Gets there. `app` is the main process, to stand in for data tests can't fetch (the AI, GitHub, Forge Cloud). */
  reach: (win: Page, app: ElectronApplication) => Promise<void>
}

// One file per area, so work on different areas never edits the same list.
export const CASES: Case[] = [
  ...SHELL,
  ...HOME,
  ...CHAT,
  ...PANE,
  ...SETTINGS,
  ...DIALOGS,
  ...ARTIFACTS
]
