import { expect, type ElectronApplication, type Page } from '@playwright/test'
import { copyFileSync, mkdirSync, readFileSync } from 'fs'
import { join, resolve } from 'path'
import { SAMPLE, openSample, toHome } from '../../e2e/launch'

// Drives the chat for the compare cases without a real AI: past chats are saved through
// the app's own chat store, and a live reply is played into the window as the events
// main would send (the AI's "send" is stood in for, so nothing runs).

const FRAMES =
  process.env.FORGE_FRAMES ??
  resolve(__dirname, '../../../../../../forge/apps/website/.forge/artifacts/frames')

/** A picture from the website's showcase (the frames use the same ones). */
export const showcase = (name: string): string => resolve(FRAMES, '../../../public/showcase', name)

/** A showcase picture as a data URL, the way a sent attachment's thumbnail is kept. */
export const thumb = (name: string): string =>
  `data:image/jpeg;base64,${readFileSync(showcase(name)).toString('base64')}`

/** A finished reply as it is saved. */
export function reply(parts: unknown[], agoMs = 60_000): Record<string, unknown> {
  return { role: 'assistant', parts, status: 'done', error: null, finishedAt: Date.now() - agoMs }
}

/** A message the person sent. */
export function said(text: string, attachments: unknown[] = []): Record<string, unknown> {
  return { role: 'user', text, attachments }
}

/** A file change step, as the AI's steps carry it. */
export function edit(path: string, added: number, removed: number): Record<string, unknown> {
  return { id: path, label: 'Updated a file', detail: path, state: 'done', added, removed }
}

/** A step of another kind. */
export function step(label: string, state = 'done'): Record<string, unknown> {
  return { id: label, label, detail: null, state }
}

/** The sample project's id and folder. */
async function sample(win: Page): Promise<{ id: string; path: string }> {
  return win.evaluate(async (name) => {
    const res = (await window.forge.projects.list()) as unknown as {
      data: { id: string; name: string; path: string }[]
    }
    const p = res.data.find((x) => x.name === name)!
    return { id: p.id, path: p.path }
  }, SAMPLE)
}

/**
 * Opens the sample project on a chat holding `messages`, with the AI stood in for: a
 * message sent from the chat box starts a reply that only `play` moves on.
 */
export async function openChat(
  win: Page,
  app: ElectronApplication,
  messages: unknown[]
): Promise<{ projectId: string; chatId: string; dir: string }> {
  await toHome(win)
  const { id, path } = await sample(win)
  const chatId = await win.evaluate(
    async ({ projectId, list }) => {
      const res = (await window.forge.chats.create(projectId)) as unknown as {
        data: { id: string }
      }
      await window.forge.chats.saveMessages(projectId, res.data.id, list)
      return res.data.id
    },
    { projectId: id, list: messages }
  )
  await app.evaluate(({ ipcMain }) => {
    for (const ch of ['agent:send', 'agent:respond', 'agent:cancel']) {
      ipcMain.removeHandler(ch)
      ipcMain.handle(ch, () => ({ success: true, data: null }))
    }
  })
  await openSample(win)
  await expect(win.getByTestId('chat-input')).toBeVisible()
  // The models have loaded (a message can't go before there's one to send it to).
  await expect(win.getByRole('button', { name: 'Choose a model' })).toContainText('·', {
    timeout: 20_000
  })
  // The saved chat has loaded (so a message sent now isn't replaced by it).
  const first = messages[0] as { text?: string } | undefined
  if (first?.text) await expect(win.getByText(first.text).first()).toBeVisible()
  else await win.waitForTimeout(1000)
  return { projectId: id, chatId, dir: path }
}

/** Types a message in the chat box and sends it (or queues it while a reply runs). */
export async function ask(win: Page, text: string): Promise<void> {
  const box = win.getByTestId('chat-input')
  await box.fill(text)
  // Give the box a moment to take the text, as it would with typing.
  await box.page().waitForTimeout(200)
  await box.press('Enter')
  await expect(box).toHaveValue('')
}

/** Plays the AI's events into the open reply, as main sends them. */
export async function play(
  app: ElectronApplication,
  ids: { projectId: string; chatId: string },
  events: unknown[]
): Promise<void> {
  await app.evaluate(
    ({ BrowserWindow }, { ids, events }) => {
      for (const event of events)
        BrowserWindow.getAllWindows()[0].webContents.send('agent:event', { ...ids, event })
    },
    { ids, events }
  )
}

/** Sends one of main's other push events (usage, preview status…). */
export async function push(
  app: ElectronApplication,
  channel: string,
  payload: unknown
): Promise<void> {
  await app.evaluate(
    ({ BrowserWindow }, { channel, payload }) =>
      BrowserWindow.getAllWindows()[0].webContents.send(channel, payload),
    { channel, payload }
  )
}

/** Copies showcase pictures into the project, where the AI's media would be saved. */
export function addMedia(dir: string, names: string[]): string[] {
  mkdirSync(join(dir, 'public', 'media'), { recursive: true })
  return names.map((n) => {
    copyFileSync(showcase(n), join(dir, 'public', 'media', n))
    return `public/media/${n}`
  })
}
