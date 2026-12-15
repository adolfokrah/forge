import type { Page } from '@playwright/test'
import { openSample, toHome } from '../e2e/launch'

/** One screen to compare: the design frame and how to reach the same screen in the app. */
export interface Case {
  name: string
  /** The frame's file name in the design board's frames folder, without .html. */
  frame: string
  reach: (win: Page) => Promise<void>
}

// Grows phase by phase as screens move to the new design.
export const CASES: Case[] = [
  { name: 'home', frame: 'split-empty', reach: (win) => toHome(win) },
  { name: 'project', frame: 'split-browser', reach: (win) => openSample(win) }
]
