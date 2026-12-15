import { expect } from '@playwright/test'
import type { Case } from '../cases'

/** Setup, before the sidebar shell. */
export const SHELL: Case[] = [
  {
    name: 'setup',
    frame: 'setup-ai-helpers',
    reach: (win) =>
      expect(win.getByRole('heading', { name: 'Welcome to Forge' })).toBeVisible({
        timeout: 20_000
      })
  }
]
