import { BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { basename } from 'path'
import { AccountSearch, AuthUserId, Bucket, Key, Upload } from './storage-args'
import { authStatus, deleteAuthUser, setUpAuth } from '../services/connectors/auth'
import { connectOAuth, disconnectOAuth } from '../services/connectors/mcp-oauth'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { getProject } from '../services/projects/store'
import { prepareProject } from '../services/projects/setup'
import { stopPreview } from '../services/preview/dev-server'
import { authUsers, dbRows, dbStatus, dbTables } from '../services/connectors/database'
import {
  deleteFile,
  fileThumbnail,
  listFiles,
  saveFile,
  setUpStorage,
  storageStatus,
  useCurrentNeonProject,
  uploadFile
} from '../services/connectors/storage'
import {
  addConnector,
  listConnectors,
  manifests,
  removeConnector,
  setAccountToken,
  setProjectSecrets,
  makeSiteKey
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

  // Neon file storage (the Neon tab's Storage section). The Neon API key stays in here.
  ipcMain.handle('storage:status', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('STORAGE_STATUS_FAILED', async () =>
      storageStatus(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('storage:setup', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('STORAGE_SETUP_FAILED', async () => {
      const project = await getProject(p.data)
      return setUpStorage(project.id, project.path, project.name)
    })
  })
  // Only from the person's click: point Forge at the Neon project DATABASE_URL now names.
  ipcMain.handle('storage:use-current-project', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('STORAGE_SETUP_FAILED', async () =>
      useCurrentNeonProject(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('storage:list', (_e, projectId: unknown, bucket: unknown, opts: unknown) => {
    const a = z
      .tuple([
        Id,
        Bucket,
        z.object({ cursor: z.string().max(2048).nullable(), search: z.string().max(200) })
      ])
      .safeParse([projectId, bucket, opts])
    if (!a.success) return err('Unknown bucket.', 'INVALID_BUCKET')
    return toResult('STORAGE_LIST_FAILED', async () =>
      listFiles(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2])
    )
  })
  ipcMain.handle('storage:thumbnail', (_e, projectId: unknown, bucket: unknown, key: unknown) => {
    const a = z.tuple([Id, Bucket, Key]).safeParse([projectId, bucket, key])
    if (!a.success) return err('Unknown file.', 'INVALID_FILE')
    return toResult('STORAGE_THUMBNAIL_FAILED', async () =>
      fileThumbnail(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2])
    )
  })
  ipcMain.handle('storage:upload', (_e, projectId: unknown, bucket: unknown, file: unknown) => {
    const a = z.tuple([Id, Bucket, Upload]).safeParse([projectId, bucket, file])
    if (!a.success) return err('That file can’t be uploaded (100 MB at most).', 'INVALID_FILE')
    return toResult('STORAGE_UPLOAD_FAILED', async () => {
      await uploadFile(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2])
      return null
    })
  })
  ipcMain.handle('storage:download', (e, projectId: unknown, bucket: unknown, key: unknown) => {
    const a = z.tuple([Id, Bucket, Key]).safeParse([projectId, bucket, key])
    if (!a.success) return err('Unknown file.', 'INVALID_FILE')
    return toResult('STORAGE_DOWNLOAD_FAILED', async () => {
      const win = BrowserWindow.fromWebContents(e.sender)
      const opts = { defaultPath: basename(a.data[2]) }
      const pick = win ? await dialog.showSaveDialog(win, opts) : await dialog.showSaveDialog(opts)
      if (pick.canceled || !pick.filePath) return false
      await saveFile(
        a.data[0],
        (await getProject(a.data[0])).path,
        a.data[1],
        a.data[2],
        pick.filePath
      )
      return true
    })
  })
  ipcMain.handle('storage:delete', (_e, projectId: unknown, bucket: unknown, key: unknown) => {
    const a = z.tuple([Id, Bucket, Key]).safeParse([projectId, bucket, key])
    if (!a.success) return err('Unknown file.', 'INVALID_FILE')
    return toResult('STORAGE_DELETE_FAILED', async () => {
      await deleteFile(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2])
      return null
    })
  })

  // Sign-in for the site's visitors (the Neon tab's Accounts section): Neon Auth.
  ipcMain.handle('accounts:status', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ACCOUNTS_STATUS_FAILED', async () =>
      authStatus(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('accounts:setup', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ACCOUNTS_SETUP_FAILED', async () =>
      setUpAuth(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('accounts:list', (_e, projectId: unknown, search: unknown) => {
    const a = z.tuple([Id, AccountSearch]).safeParse([projectId, search])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ACCOUNTS_LIST_FAILED', async () =>
      authUsers(a.data[0], (await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle('accounts:delete', (_e, projectId: unknown, userId: unknown) => {
    const a = z.tuple([Id, AuthUserId]).safeParse([projectId, userId])
    if (!a.success) return err('Unknown account.', 'INVALID_ACCOUNT')
    return toResult('ACCOUNTS_DELETE_FAILED', async () => {
      await deleteAuthUser(a.data[0], (await getProject(a.data[0])).path, a.data[1])
      return null
    })
  })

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

  // "Connect with <service>": the service's own sign-in in the browser; tokens stay here.
  let signingIn: string | null = null
  ipcMain.handle('connectors:oauth-connect', (_e, id: unknown) => {
    const a = ConnectorId.safeParse(id)
    if (!a.success) return err('Unknown connector.', 'INVALID_ID')
    return toResult('CONNECTORS_OAUTH_FAILED', async () => {
      const m = (await manifests()).find((c) => c.id === a.data)
      if (!m?.oauth || !m.mcp) throw new Error('This connector has no sign-in.')
      if (signingIn) throw new Error('Finish the other sign-in in your browser first.')
      signingIn = m.id
      try {
        // Only the service's own https sign-in page is opened (mcp-oauth checks the address).
        const s = await connectOAuth(
          m.id,
          m.mcp.url,
          (url) => shell.openExternal(url),
          undefined,
          m.mcp.scopes
        )
        return { account: s.account ?? null }
      } finally {
        signingIn = null
      }
    })
  })
  ipcMain.handle('connectors:oauth-disconnect', (_e, id: unknown) => {
    const a = ConnectorId.safeParse(id)
    if (!a.success) return err('Unknown connector.', 'INVALID_ID')
    return toResult('CONNECTORS_OAUTH_FAILED', async () => (await disconnectOAuth(a.data), null))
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
  // After signing in: the service makes the site's own key (never shown to the AI).
  ipcMain.handle('connectors:make-site-key', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, ConnectorId]).safeParse([projectId, id])
    if (!a.success) return err('Unknown connector.', 'INVALID_ID')
    return toResult('CONNECTORS_SITE_KEY_FAILED', async () => {
      const project = await getProject(a.data[0])
      await makeSiteKey(a.data[1], project.path, project.name)
      stopPreview(project.id)
      void prepareProject(project)
      return listConnectors(project.id, project.path)
    })
  })

  ipcMain.handle('connectors:open-link', (_e, id: unknown, url: unknown) => {
    const a = z.tuple([ConnectorId, z.string().url()]).safeParse([id, url])
    if (!a.success) return err('Unknown link.', 'INVALID_URL')
    return toResult('CONNECTORS_LINK_FAILED', async () => {
      const m = (await manifests()).find((c) => c.id === a.data[0])
      const known = [
        ...(m?.links.map((l) => l.url) ?? []),
        ...(m?.account ? [m.account.url] : []),
        ...(m?.secrets.flatMap((s) => (s.url ? [s.url] : [])) ?? [])
      ]
      if (!known.includes(a.data[1])) throw new Error('Unknown link.')
      await shell.openExternal(a.data[1])
      return null
    })
  })
}
