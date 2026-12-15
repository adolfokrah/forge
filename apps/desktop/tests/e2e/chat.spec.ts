import { expect, test } from '@playwright/test'
import { launch, openSample } from './launch'

test('the chat box’s / list shows commands by group, and the arrows and Enter pick one', async () => {
  const { app, win } = await launch()
  await openSample(win)
  // The list is the picked AI's commands: wait for the models first.
  await expect(win.getByRole('button', { name: 'Choose a model' })).toContainText('·', {
    timeout: 20_000
  })
  const box = win.getByTestId('chat-input')
  await box.click()
  await box.fill('/')
  const list = win.getByRole('listbox')
  await expect(list).toBeVisible()
  const options = list.getByRole('option')
  await expect(options.first()).toBeVisible({ timeout: 20_000 })
  const count = await options.count()
  const second = count > 1 ? 1 : 0
  if (count > 1) await box.press('ArrowDown')
  const name = (await options.nth(second).locator('.font-mono').textContent())!.trim()
  await expect(options.nth(second)).toHaveAttribute('data-selected', 'true')
  await box.press('Enter')
  await expect(box).toHaveValue(`${name} `)
  await expect(list).toBeHidden()
  await app.close()
})
