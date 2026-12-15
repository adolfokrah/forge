import { _electron as electron, expect, test, type Page } from '@playwright/test'

// Live runs against the person's own Claude and Codex: questions, approvals and
// plans show as cards in chat and the answers reach the AI. Set FORGE_LIVE=1.
test.skip(!process.env.FORGE_LIVE, 'live AI runs: set FORGE_LIVE=1')
test.setTimeout(8 * 60_000)

const SHOTS = process.env.FORGE_SHOTS

async function openSmokeTest(win: Page, agent: 'claude' | 'codex'): Promise<void> {
  const models = await win.evaluate(async () => (await window.forge.models.list()) as unknown)
  const list = (models as { data: { id: string; agent: string; available: boolean }[] }).data
  const model = list.find(
    (m) => m.agent === agent && m.available && (agent === 'codex' || m.id === 'sonnet')
  )
  expect(model, `${agent} model`).toBeTruthy()
  await win.evaluate((id) => {
    localStorage.setItem('forge.onboarded', '1')
    localStorage.setItem('forge.toured', '1')
    localStorage.setItem('forge.model', JSON.stringify({ state: { selectedId: id }, version: 0 }))
    localStorage.setItem(
      'forge.composer',
      JSON.stringify({ state: { effort: 'low', planFirst: false }, version: 0 })
    )
  }, model!.id)
  await win.reload()
  await win.getByTestId('recent-project').filter({ hasText: 'Smoke Test' }).first().click()
  await win.getByTitle('New chat').click()
}

async function say(win: Page, text: string): Promise<void> {
  const box = win.getByTestId('chat-input')
  await box.fill(text)
  await box.press('Enter')
}

/** "Plan first" lives in the composer's Permissions menu. */
async function togglePlanFirst(win: Page): Promise<void> {
  await win.getByTitle('Permissions').click()
  await win.getByRole('menuitemcheckbox', { name: /Plan first/ }).click()
  await win.keyboard.press('Escape')
}

const idle = (win: Page): Promise<void> =>
  expect(win.getByTitle('Send (Enter)')).toBeVisible({ timeout: 5 * 60_000 })

test('Claude: questions and approvals', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  await openSmokeTest(win, 'claude')

  await say(
    win,
    'Use the AskUserQuestion tool to ask me whether I prefer red or blue. Do not change any files. Then reply with just my answer.'
  )
  const card = win.getByTestId('ask-card').filter({ hasText: /question/ })
  await expect(card).toBeVisible({ timeout: 3 * 60_000 })
  if (SHOTS) await win.screenshot({ path: `${SHOTS}/claude-question.png` })
  await card.getByRole('button', { name: /Blue/ }).click()
  await card.getByRole('button', { name: 'Send answers' }).click()
  await expect(
    win.locator('[data-testid=ask-card][data-answered]', { hasText: 'Blue' })
  ).toBeVisible()
  await idle(win)
  await expect(win.getByTestId('chat-message').last()).toContainText(/blue/i)

  await say(
    win,
    'Run the shell command `whoami` and tell me exactly what it printed. Do not change any files.'
  )
  const ok = win.getByTestId('ask-card').filter({ hasText: /The AI (wants|needs)/ })
  await expect(ok).toBeVisible({ timeout: 3 * 60_000 })
  if (SHOTS) await win.screenshot({ path: `${SHOTS}/claude-permission.png` })
  await ok.getByRole('button', { name: 'This once' }).click()
  await expect(
    win.locator('[data-testid=ask-card][data-answered]', { hasText: 'You allowed it.' })
  ).toBeVisible()
  await idle(win)
  await app.close()
})

test('Codex: approvals and plan first', async () => {
  const app = await electron.launch({ args: ['.'] })
  const win = await app.firstWindow()
  await openSmokeTest(win, 'codex')

  await say(
    win,
    'Using a shell command, create the file /tmp/forge-approval-test.txt containing hi. It is outside the project, so ask for permission. Do not change files in this project.'
  )
  const ok = win.getByTestId('ask-card').filter({ hasText: /The AI (wants|needs)/ })
  await expect(ok).toBeVisible({ timeout: 4 * 60_000 })
  if (SHOTS) await win.screenshot({ path: `${SHOTS}/codex-permission.png` })
  await ok.getByRole('button', { name: 'No', exact: true }).click()
  await expect(
    win.locator('[data-testid=ask-card][data-answered]', { hasText: 'You said no.' })
  ).toBeVisible()
  await idle(win)

  await togglePlanFirst(win)
  await say(win, 'Change the main heading on the home page to say Hello.')
  const plan = win.getByTestId('ask-card').filter({ hasText: 'The plan is ready.' })
  await expect(plan).toBeVisible({ timeout: 4 * 60_000 })
  if (SHOTS) await win.screenshot({ path: `${SHOTS}/codex-plan.png` })
  await win.getByTitle('Stop').click()
  await expect(
    win.locator('[data-testid=ask-card][data-answered]', { hasText: 'Not answered' })
  ).toBeVisible()
  await idle(win)
  await togglePlanFirst(win)
  await app.close()
})
