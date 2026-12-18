import { ipcMain } from 'electron'
import { listScreens, screenThumbnail } from '../services/figma/figlens'
import { chooseFigmaFile } from '../services/figma/choose-file'
import { z } from 'zod'
import { Answer, Send } from './agent-args'
import { toResult, err } from '../lib/result'
import { harnessInfo } from '@forge/harness'
import { detectAgents } from '../services/agents/registry'
import { HARNESSES } from '../services/agents/harnesses'
import { listModels } from '../services/agents/models'
import { sendMessage, cancelMessage } from '../services/agents/runner'
import { respond } from '../services/agents/prompts'
import { listCommands } from '../services/agents/commands'
import type { SendMessageArgs } from '@shared/ipc-types'
import { getUsage } from '../services/usage/usage'

export function registerAgentHandlers(): void {
  ipcMain.handle('agents:detect', () => toResult('AGENT_DETECT_FAILED', detectAgents))
  ipcMain.handle('agents:harnesses', () =>
    toResult('AGENT_DETECT_FAILED', async () => HARNESSES.map(harnessInfo))
  )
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

  ipcMain.handle('agent:cancel', async (_e, projectId: unknown, chatId: unknown) => {
    const id = z
      .tuple([z.string().uuid(), z.string().uuid().optional()])
      .safeParse([projectId, chatId])
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    cancelMessage(...id.data)
    return toResult('AGENT_CANCEL_FAILED', async () => null)
  })

  ipcMain.handle('figma:choose', async (e) => {
    const path = await chooseFigmaFile(e.sender)
    return toResult('FIGMA_CHOOSE_FAILED', async () => path)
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
