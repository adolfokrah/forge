import { BrowserWindow, dialog, ipcMain } from 'electron'
import { listScreens, screenThumbnail } from '../services/figma/figlens'
import { z } from 'zod'
import { ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@shared/constants'
import { toResult, err } from '../lib/result'
import { detectAgents } from '../services/agents/registry'
import { listModels } from '../services/agents/models'
import { sendMessage, cancelMessage } from '../services/agents/runner'
import { respond } from '../services/agents/prompts'
import { listCommands } from '../services/agents/commands'
import type { SendMessageArgs } from '@shared/ipc-types'
import { getUsage } from '../services/usage/usage'

const Attachment = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('file'),
    name: z.string().min(1).max(200),
    mime: z.enum(ATTACHMENT_TYPES as [string, ...string[]]),
    data: z
      .instanceof(Uint8Array)
      .refine((d) => d.byteLength <= MAX_ATTACHMENT_BYTES, 'File is too big')
  }),
  z.object({
    kind: z.literal('element'),
    selector: z.string().max(2000),
    tag: z.string().min(1).max(40),
    text: z.string().max(2000),
    html: z.string().max(4000),
    frame: z
      .string()
      .regex(/^[a-z0-9][a-z0-9-]{0,80}$/)
      .optional(),
    brief: z
      .string()
      .regex(/^\.forge\/artifacts\/briefs\/[a-z0-9-]{1,120}\.md$/)
      .optional(),
    image: z
      .instanceof(Uint8Array)
      .refine((d) => d.byteLength <= MAX_ATTACHMENT_BYTES, 'Image is too big')
  }),
  z.object({
    kind: z.literal('figma'),
    path: z
      .string()
      .max(4096)
      .regex(/\.fig$/i, 'Only .fig files'),
    name: z.string().min(1).max(200),
    screens: z
      .array(z.object({ id: z.string().regex(/^[\w:;-]{1,100}$/), name: z.string().max(300) }))
      .min(1, 'Pick at least one screen')
      .max(MAX_ATTACHMENTS)
  }),
  z.object({
    kind: z.literal('link'),
    url: z
      .string()
      .url()
      .max(2000)
      .refine((u) => /^https?:\/\//.test(u), 'Only web links')
  })
])

const Send = z.object({
  projectId: z.string().uuid(),
  chatId: z.string().uuid(),
  text: z.string().trim().min(1).max(20_000),
  modelId: z.string().min(1).max(100),
  attachments: z.array(Attachment).max(MAX_ATTACHMENTS).default([]),
  effort: z.enum(['low', 'medium', 'high']).optional(),
  planFirst: z.boolean().optional(),
  target: z.enum(['site', 'artifacts']).optional()
})

const Answer = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('question'),
    answers: z.record(z.string().max(200), z.array(z.string().max(5000)).max(20))
  }),
  z.object({ kind: z.literal('permission'), decision: z.enum(['allow', 'always', 'deny']) }),
  z.object({
    kind: z.literal('plan'),
    approve: z.boolean(),
    feedback: z.string().max(5000).optional()
  })
])

export function registerAgentHandlers(): void {
  ipcMain.handle('agents:detect', () => toResult('AGENT_DETECT_FAILED', detectAgents))
  ipcMain.handle('models:list', () =>
    toResult('MODEL_LIST_FAILED', async () => listModels(await detectAgents()))
  )

  ipcMain.handle('usage:get', () => toResult('USAGE_FAILED', getUsage))

  ipcMain.handle('agent:send', async (_e, raw: unknown) => {
    const args = Send.safeParse(raw)
    if (!args.success) {
      const issue = args.error.issues[0]
      const message =
        issue?.path[0] === 'attachments'
          ? `Attachment problem: ${issue.message}`
          : 'Write a message first.'
      return err(message, 'INVALID_MESSAGE')
    }
    return toResult('AGENT_SEND_FAILED', async () => {
      await sendMessage(args.data as SendMessageArgs)
      return null
    })
  })

  ipcMain.handle('agent:cancel', async (_e, raw: unknown) => {
    const id = z.string().uuid().safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    cancelMessage(id.data)
    return toResult('AGENT_CANCEL_FAILED', async () => null)
  })

  ipcMain.handle('figma:choose', async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    const opts: Electron.OpenDialogOptions = {
      title: 'Choose a Figma file',
      message: 'In Figma: File, Save local copy. Then choose the .fig file here.',
      filters: [{ name: 'Figma design', extensions: ['fig'] }],
      properties: ['openFile']
    }
    const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts)
    return toResult('FIGMA_CHOOSE_FAILED', async () =>
      res.canceled ? null : (res.filePaths[0] ?? null)
    )
  })
  ipcMain.handle('figma:screens', async (_e, path: unknown) => {
    const p = z.string().max(4096).safeParse(path)
    if (!p.success) return err('Choose a .fig file.', 'INVALID_PATH')
    return toResult('FIGMA_READ_FAILED', () => listScreens(p.data))
  })
  ipcMain.handle('figma:thumbnail', async (_e, path: unknown, id: unknown) => {
    const a = z
      .tuple([z.string().max(4096), z.string().regex(/^[\w:;-]{1,100}$/)])
      .safeParse([path, id])
    if (!a.success) return err('Unknown screen.', 'INVALID_ID')
    return toResult('FIGMA_THUMB_FAILED', () => screenThumbnail(a.data[0], a.data[1]))
  })

  ipcMain.handle(
    'agent:respond',
    async (_e, projectId: unknown, promptId: unknown, answer: unknown) => {
      const a = z
        .tuple([z.string().uuid(), z.string().uuid(), Answer])
        .safeParse([projectId, promptId, answer])
      if (!a.success) return err('That answer could not be read.', 'INVALID_ANSWER')
      return toResult('AGENT_RESPOND_FAILED', async () => {
        if (!respond(a.data[0], a.data[1], a.data[2]))
          throw new Error('The AI is no longer waiting for this.')
        return null
      })
    }
  )

  ipcMain.handle('agent:commands', async (_e, projectId: unknown, modelId: unknown) => {
    const a = z
      .tuple([z.string().uuid(), z.string().min(1).max(100)])
      .safeParse([projectId, modelId])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('AGENT_COMMANDS_FAILED', () => listCommands(a.data[0], a.data[1]))
  })
}
