import { expect, test } from '@playwright/test'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { launch, openSample, openToolTab, sampleDir } from './launch'

test('a project opens without starting its preview, and has no Neon tab until Neon is added', async () => {
  const { app, win } = await launch()
  await openSample(win)
  // "Start the preview automatically" is off in end-to-end mode, so nothing is installed.
  await expect(win.getByText('The preview starts when you’re ready.')).toBeVisible()
  await expect(win.getByRole('button', { name: /Start preview/ })).toBeVisible()
  await expect(win.getByRole('tab', { name: /^Neon/ })).toHaveCount(0)
  // The site's tab, Design and Motion: other tool tabs join the row when they're opened.
  for (const name of ['Your site', 'Design', 'Motion'])
    await expect(win.getByRole('tab', { name, exact: true })).toBeVisible()
  for (const name of [/^History/, /^Code/])
    await expect(win.getByRole('tab', { name })).toHaveCount(0)
  await app.close()
})

test('History counts versions saved since it was last opened', async () => {
  const { app, win, home } = await launch()
  await openSample(win)
  await openToolTab(win, 'History')
  await win.getByRole('tab', { name: 'Your site' }).click()
  const history = win.getByRole('tab', { name: /^History/ })
  await expect(history.getByTestId('tab-badge')).toHaveCount(0)

  // A change saved as a version, the way an AI reply saves one.
  await writeFile(join(sampleDir(home), 'notes.txt'), 'Opening hours: 9 to 5\n')
  const saved = await app.evaluate(async () =>
    (
      globalThis as unknown as {
        __forgeE2E: { saveVersion: (title: string) => Promise<boolean> }
      }
    ).__forgeE2E.saveVersion('Added opening hours')
  )
  expect(saved).toBe(true)
  await expect(history.getByTestId('tab-badge')).toHaveText('1', { timeout: 10_000 })

  // Opening History clears it.
  await history.click()
  await expect(win.getByText('Added opening hours').first()).toBeVisible()
  await expect(history.getByTestId('tab-badge')).toHaveCount(0)
  await app.close()
})
