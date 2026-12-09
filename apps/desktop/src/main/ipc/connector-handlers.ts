import { ipcMain, shell } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { getProject } from '../services/projects/store'
import { prepareProject } from '../services/projects/setup'
import { stopPreview } from '../services/preview/dev-server'
import { dbRows, dbStatus, dbTables } from '../services/connectors/database'
import {
  addConnector,
  listConnectors,
  manifests,
  removeConnector,
  setAccountToken,
  setProjectSecrets
} from '../services/connectors/registry'

const Id = z.string().uuid()
const ConnectorId = z.string().regex(/^[a-z][a-z0-9-]{0,40}$/)

export function registerConnectorHandlers(): void {
  ipcMain.handle('db:status', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('DB_STATUS_FAILED', async () =>
      dbStatus(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('db:tables', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('DB_TABLES_FAILED', async () =>
      dbTables(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle(
    'db:rows',
    (_e, projectId: unknown, schema: unknown, table: unknown, opts: unknown) => {
      const a = z
        .tuple([
          Id,
          z.string().max(63),
          z.string().max(63),
          z.object({ page: z.number().int().min(0).max(100_000), search: z.string().max(200) })
        ])
        .safeParse([projectId, schema, table, opts])
      if (!a.success) return err('Unknown table.', 'INVALID_TABLE')
      return toResult('DB_ROWS_FAILED', async () =>
        dbRows(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2], a.data[3])
      )
    }
  )

  ipcMain.handle('connectors:list', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('CONNECTORS_LIST_FAILED', async () =>
      listConnectors(p.data, (await getProject(p.data)).path)
    )
  })

  ipcMain.handle('connectors:add', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, ConnectorId]).safeParse([projectId, id])
    if (!a.success) return err('Unknown connector.', 'INVALID_ID')
    return toResult('CONNECTORS_ADD_FAILED', async () => {
      await addConnector(...a.data)
      return listConnectors(a.data[0], (await getProject(a.data[0])).path)
    })
  })

  ipcMain.handle('connectors:remove', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, ConnectorId]).safeParse([projectId, id])
    if (!a.success) return err('Unknown connector.', 'INVALID_ID')
    return toResult('CONNECTORS_REMOVE_FAILED', async () => {
      await removeConnector(...a.data)
      return listConnectors(a.data[0], (await getProject(a.data[0])).path)
    })
  })

  // Account keys (e.g. Neon API key) are per Mac, kept in the Keychain.
  ipcMain.handle('connectors:set-account', (_e, id: unknown, token: unknown) => {
    const a = z
      .tuple([ConnectorId, z.string().trim().min(8).max(4096).nullable()])
      .safeParse([id, token])
    if (!a.success) return err('That key looks too short.', 'INVALID_KEY')
    return toResult(
      'CONNECTORS_ACCOUNT_FAILED',
      async () => (await setAccountToken(...a.data), null)
    )
  })

  // Keys the site needs go to the project's .env.local; the preview restarts to read them.
  ipcMain.handle(
    'connectors:set-secrets',
    (_e, projectId: unknown, id: unknown, values: unknown) => {
      const a = z
        .tuple([Id, ConnectorId, z.record(z.string().max(100), z.string().max(8192))])
        .safeParse([projectId, id, values])
      if (!a.success) return err('Those keys could not be saved.', 'INVALID_SECRETS')
      return toResult('CONNECTORS_SECRETS_FAILED', async () => {
        const project = await getProject(a.data[0])
        await setProjectSecrets(project.path, a.data[1], a.data[2])
        stopPreview(project.id)
        void prepareProject(project)
        return listConnectors(project.id, project.path)
      })
    }
  )

  // Only links a connector lists (its site, docs, where to get keys) open from here.
  ipcMain.handle('connectors:open-link', (_e, id: unknown, url: unknown) => {
    const a = z.tuple([ConnectorId, z.string().url()]).safeParse([id, url])
    if (!a.success) return err('Unknown link.', 'INVALID_URL')
    return toResult('CONNECTORS_LINK_FAILED', async () => {
      const m = (await manifests()).find((c) => c.id === a.data[0])
      const known = [
        ...(m?.links.map((l) => l.url) ?? []),
        ...(m?.account ? [m.account.url] : []),
        ...(m?.secrets.map((s) => s.url) ?? [])
      ]
      if (!known.includes(a.data[1])) throw new Error('Unknown link.')
      await shell.openExternal(a.data[1])
      return null
    })
  })
}
