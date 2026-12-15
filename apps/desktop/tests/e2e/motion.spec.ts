import { expect, test } from '@playwright/test'
import { launch, openSample, openToolTab, sidebarRow } from './launch'

// Forge Motion: the pane's "+" opens it as a tab. Before its video tools are set up it
// offers the one-click setup; once they are, a project without videos offers ideas for the
// chat. (Setting up downloads the tools, so it isn't run here.)

test('Motion opens from the + menu, with its setup or its ideas for the chat', async () => {
  const { app, win } = await launch()
  try {
    await openSample(win)
    await openToolTab(win, 'Motion')
    await expect(win.getByRole('tab', { name: /Motion/ })).toBeVisible()
    const setup = win.getByRole('button', { name: 'Set up Forge Motion' })
    const empty = win.getByText('No videos yet')
    await expect(setup.or(empty)).toBeVisible({ timeout: 15_000 })
    if (await empty.isVisible()) {
      await win.getByRole('button', { name: /30-second launch video/ }).click()
      await expect(win.getByRole('textbox').first()).toHaveValue(/30-second launch video/)
    }
    // Leaving the project and coming back keeps the Motion tab.
    await sidebarRow(win, 'Projects').click()
    await win.getByTestId('project-card').filter({ hasText: 'Sample Shop' }).first().click()
    await expect(win.getByRole('tab', { name: /Motion/ })).toBeVisible()
    // Nothing in Motion names the video tool.
    await expect(win.getByText(/hyperframes|heygen/i)).toHaveCount(0)
  } finally {
    await app.close()
  }
})
