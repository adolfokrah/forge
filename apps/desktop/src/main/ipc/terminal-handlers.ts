import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject } from '../services/projects/store'
import {
  closeTerminal,
  createTerminal,
  listTerminals,
  resizeTerminal,
  terminalOutput,
  writeTerminal
} from '../services/terminal/sessions'

const Id = z.string().uuid()
const Size = z.number().int().min(1).max(1000)

/** Forge's own terminals: a project's Terminal tab, and typing into any of them. */
export function registerTerminalHandlers(): void {
  ipcMain.handle('terminal:list', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('TERMINAL_LIST_FAILED', async () => listTerminals(p.data))
  })
  ipcMain.handle('terminal:create', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('TERMINAL_CREATE_FAILED', async () =>
      createTerminal(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('terminal:output', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown terminal.', 'INVALID_ID')
    return toResult('TERMINAL_OUTPUT_FAILED', async () => terminalOutput(p.data))
  })
  ipcMain.handle('terminal:write', (_e, id: unknown, data: unknown) => {
    const a = z.tuple([Id, z.string().max(100_000)]).safeParse([id, data])
    if (!a.success) return err('Unknown terminal.', 'INVALID_ID')
    return toResult('TERMINAL_WRITE_FAILED', async () => (writeTerminal(...a.data), null))
  })
  ipcMain.handle('terminal:resize', (_e, id: unknown, cols: unknown, rows: unknown) => {
    const a = z.tuple([Id, Size, Size]).safeParse([id, cols, rows])
    if (!a.success) return err('Unknown terminal.', 'INVALID_ID')
    return toResult('TERMINAL_RESIZE_FAILED', async () => (resizeTerminal(...a.data), null))
  })
  ipcMain.handle('terminal:close', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown terminal.', 'INVALID_ID')
    return toResult('TERMINAL_CLOSE_FAILED', async () => (closeTerminal(p.data), null))
  })
}
