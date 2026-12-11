import { ipcMain, shell } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import {
  addCustomMcp,
  listCustomMcp,
  removeCustomMcp,
  signInCustomMcp
} from '../services/connectors/custom-mcp'

const Id = z.string().uuid()
const ServerId = z.string().regex(/^custom-[a-z0-9-]{1,40}$/)
const Input = z.object({
  name: z.string().max(60),
  url: z.string().max(2048),
  auth: z.enum(['auto', 'oauth', 'bearer', 'api_key', 'none']),
  header: z.string().max(64).optional(),
  secret: z.string().max(8192).optional()
})

// One sign-in in the browser at a time.
let signingIn = false
async function oneSignIn<T>(fn: () => Promise<T>): Promise<T> {
  if (signingIn) throw new Error('Finish the other sign-in in your browser first.')
  signingIn = true
  try {
    return await fn()
  } finally {
    signingIn = false
  }
}
// Only the service's own https sign-in page is opened (mcp-oauth checks the address).
const openBrowser = (url: string): Promise<void> => shell.openExternal(url)

/** Custom MCP servers the person adds in the Connectors tab. Keys never leave main. */
export function registerCustomMcpHandlers(): void {
  ipcMain.handle('custom-mcp:list', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('CUSTOM_MCP_LIST_FAILED', async () => listCustomMcp(p.data))
  })
  ipcMain.handle('custom-mcp:add', (_e, projectId: unknown, input: unknown) => {
    const a = z.tuple([Id, Input]).safeParse([projectId, input])
    if (!a.success) return err('Check the server’s details.', 'INVALID_INPUT')
    return toResult('CUSTOM_MCP_ADD_FAILED', () =>
      oneSignIn(() => addCustomMcp(a.data[0], a.data[1], openBrowser))
    )
  })
  ipcMain.handle('custom-mcp:sign-in', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, ServerId]).safeParse([projectId, id])
    if (!a.success) return err('Unknown server.', 'INVALID_ID')
    return toResult('CUSTOM_MCP_SIGN_IN_FAILED', () =>
      oneSignIn(() => signInCustomMcp(a.data[0], a.data[1], openBrowser))
    )
  })
  ipcMain.handle('custom-mcp:remove', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, ServerId]).safeParse([projectId, id])
    if (!a.success) return err('Unknown server.', 'INVALID_ID')
    return toResult('CUSTOM_MCP_REMOVE_FAILED', () => removeCustomMcp(a.data[0], a.data[1]))
  })
}
