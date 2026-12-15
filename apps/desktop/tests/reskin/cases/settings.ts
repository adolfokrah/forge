import { expect, type Page } from '@playwright/test'
import { openSample, openSettings } from '../../e2e/launch'
import { stubBilling } from './billing-fixture'
import type { Case } from '../cases'

/** Settings opened from the sample project (so its group shows, as in the frames), at one page. */
async function settingsAt(win: Page, item: string): Promise<void> {
  await openSample(win)
  await win.mouse.move(0, 0)
  await openSettings(win)
  const nav = win.getByRole('navigation', { name: 'Settings sections' })
  await nav.getByRole('button', { name: item, exact: true }).click()
  await expect(
    win
      .getByRole('region', { name: 'Settings page' })
      .getByRole('heading', { name: item, level: 1 })
  ).toBeVisible()
}

const page = (name: string, frame: string, item: string): Case => ({
  name,
  frame,
  reach: (win) => settingsAt(win, item)
})

/** Secrets & keys with two secrets added, so the table shows. */
const secrets: Case = {
  name: 'settings-secrets',
  frame: 'settings-secrets',
  reach: async (win) => {
    await settingsAt(win, 'Secrets & keys')
    for (const [name, value] of [
      ['VITE_NEON_DATABASE_URL', 'postgres://user:pw@ep-cool.neon.tech/db'],
      ['STRIPE_SECRET_KEY', 'sk_test_51abcdefghijk']
    ]) {
      await win.getByLabel('Name', { exact: true }).fill(name)
      await win.getByLabel('Value', { exact: true }).fill(value)
      await win.getByRole('button', { name: 'Add', exact: true }).click()
      await expect(win.getByRole('cell', { name, exact: true })).toBeVisible()
    }
  }
}

/** A Billing page, with Forge Cloud's answers stood in for. */
const billing = (name: string, item: string): Case => ({
  name,
  frame: name,
  reach: async (win, app) => {
    await stubBilling(app)
    await settingsAt(win, item)
  }
})

/** Skills with one added, so the list and the editor show. */
const skills: Case = {
  name: 'settings-skills',
  frame: 'settings-skills',
  reach: async (win) => {
    await settingsAt(win, 'Skills')
    await win.getByRole('button', { name: '＋ New skill' }).click()
    await win.getByLabel('Name').fill('Brand voice')
    await win
      .getByLabel('When to use it')
      .fill('Writing any text on the site: headings, buttons, emails')
    await win
      .getByLabel('Instructions')
      .fill('Write like a calm friend who builds things.\nShort sentences. No hype words.')
    await win.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(win.getByRole('button', { name: 'Delete' })).toBeVisible()
  }
}

/** The settings screens (see the reskin plan). */
export const SETTINGS: Case[] = [
  page('settings-ai', 'split-settings', 'AI helpers'),
  page('settings-accounts', 'settings-accounts', 'Accounts'),
  page('settings-hosting', 'settings-hosting', 'Hosting & domains'),
  page('settings-appearance', 'settings-appearance', 'Appearance'),
  page('settings-projects', 'settings-projects', 'Projects'),
  page('settings-privacy', 'settings-privacy', 'Privacy'),
  page('settings-shortcuts', 'settings-shortcuts', 'Keyboard shortcuts'),
  secrets,
  skills,
  page('settings-notes', 'settings-notes', 'Notes for the AI'),
  page('settings-permissions', 'settings-permissions', 'Permissions'),
  billing('settings-plan', 'Plan'),
  billing('settings-usage', 'Usage'),
  billing('settings-invoices', 'Invoices')
]
