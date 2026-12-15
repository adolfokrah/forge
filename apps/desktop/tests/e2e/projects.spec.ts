import { expect, test } from '@playwright/test'
import { launch, openSample, sidebarRow, toHome, SAMPLE } from './launch'

test('Projects has its own page; the sidebar lists the open project’s chats; New chat without a project asks where first', async () => {
  const { app, win } = await launch()
  await toHome(win)

  // No project open: the sidebar has no chats, and New chat starts a project, asking where its files go.
  await expect(win.getByText('Open a project to see its chats.')).toBeVisible()
  await sidebarRow(win, 'New chat').click()
  await expect(win.locator('[data-slot="popover-content"]')).toBeVisible()
  await win.keyboard.press('Escape')

  // The Projects page lists the project; opening it shows its chats in the sidebar, under its name.
  await sidebarRow(win, 'Projects').click()
  await expect(win.getByRole('heading', { name: 'Projects' })).toBeVisible()
  await expect(win.getByTestId('project-card').filter({ hasText: SAMPLE })).toBeVisible()
  await openSample(win)
  await expect(win.locator('[data-sidebar="group-label"]', { hasText: SAMPLE })).toBeVisible()
  await expect(win.getByText('Open a project to see its chats.')).toHaveCount(0)

  // Going to Projects keeps that project's chats and its tools in the sidebar.
  await sidebarRow(win, 'Projects').click()
  await expect(win.locator('[data-sidebar="group-label"]', { hasText: SAMPLE })).toBeVisible()
  await expect(sidebarRow(win, 'Artifacts')).toBeVisible()
  await expect(sidebarRow(win, 'Connectors')).toBeVisible()
  await app.close()
})

test('the project open last time opens again at launch', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await openSample(win)
  await expect(win.getByTestId('chat-input')).toBeVisible()
  // A new launch of the window (setup is remembered): straight back into the project.
  await win.reload()
  await expect(win.getByTestId('chat-input')).toBeVisible({ timeout: 20_000 })
  await expect(win.getByRole('heading', { name: /what do you want to build/i })).toHaveCount(0)
  await app.close()
})
