import { ipcMain, shell } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import type { IpcResult } from '@shared/ipc-types'
import { getProject } from '../services/projects/store'
import { cloneAsProject } from '../services/github/clone-project'
import { isBusy } from '../services/agents/runner'
import {
  cancelSignIn,
  clearToken,
  getAccount,
  openInstallPage,
  startSignIn
} from '../services/github/auth'
import {
  listOwners,
  listRepos,
  publish,
  setAutoBackup,
  setMode,
  syncStatus
} from '../services/github/projects'

const Id = z.string().uuid()
const RepoName = z
  .string()
  .regex(/^[A-Za-z0-9._-]{1,100}$/, 'Use letters, numbers, dots, dashes or underscores.')
const Owner = z.string().regex(/^[A-Za-z0-9-]{1,39}$/)

/** Runs a project action, refusing while the AI is still changing files. */
function projectAction<T>(
  code: string,
  raw: unknown,
  fn: (id: string, dir: string) => Promise<T>
): Promise<IpcResult<T>> | IpcResult<T> {
  const id = Id.safeParse(raw)
  if (!id.success) return err<T>('Unknown project.', 'INVALID_ID')
  if (isBusy(id.data)) return err<T>('Wait for Forge to finish its current change.', 'BUSY')
  return toResult(code, async () => fn(id.data, (await getProject(id.data)).path))
}

export function registerGitHubHandlers(): void {
  ipcMain.handle('github:account', () => toResult('GITHUB_ACCOUNT_FAILED', getAccount))
  ipcMain.handle('github:sign-in', () => toResult('GITHUB_SIGN_IN_FAILED', startSignIn))
  ipcMain.handle('github:sign-in-cancel', () =>
    toResult('GITHUB_SIGN_IN_FAILED', async () => (cancelSignIn(), null))
  )
  ipcMain.handle('github:sign-out', () =>
    toResult('GITHUB_SIGN_OUT_FAILED', async () => (clearToken(), null))
  )
  ipcMain.handle('github:open-install', () =>
    toResult('GITHUB_INSTALL_FAILED', async () => (await openInstallPage(), null))
  )
  ipcMain.handle('github:repos', () => toResult('GITHUB_REPOS_FAILED', listRepos))
  ipcMain.handle('github:owners', () => toResult('GITHUB_OWNERS_FAILED', listOwners))

  ipcMain.handle('github:status', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_STATUS_FAILED', async () =>
      syncStatus(id.data, (await getProject(id.data)).path)
    )
  })

  ipcMain.handle('github:publish', (_e, projectId: unknown, opts: unknown) => {
    const o = z.object({ owner: Owner, name: RepoName, private: z.boolean() }).safeParse(opts)
    if (!o.success) return err(o.error.issues[0]?.message ?? 'Check the name.', 'INVALID_REPO')
    return projectAction('GITHUB_PUBLISH_FAILED', projectId, (id, dir) => publish(id, dir, o.data))
  })

  ipcMain.handle('github:set-mode', (_e, projectId: unknown, mode: unknown) => {
    const a = z.tuple([Id, z.enum(['direct', 'review'])]).safeParse([projectId, mode])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_MODE_FAILED', async () => (setMode(...a.data), null))
  })
  ipcMain.handle('github:set-auto', (_e, projectId: unknown, on: unknown) => {
    const a = z.tuple([Id, z.boolean()]).safeParse([projectId, on])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_AUTO_FAILED', async () => (setAutoBackup(...a.data), null))
  })

  ipcMain.handle('github:clone', (_e, fullName: unknown) => {
    const f = z
      .string()
      .regex(/^[\w.-]+\/[\w.-]+$/)
      .safeParse(fullName)
    if (!f.success) return err('Unknown repository.', 'INVALID_REPO')
    return toResult('GITHUB_CLONE_FAILED', () => cloneAsProject(f.data))
  })

  // Only github.com pages open from here.
  ipcMain.handle('github:open-url', (_e, url: unknown) => {
    const u = z
      .string()
      .url()
      .refine((s) => s.startsWith('https://github.com/'))
      .safeParse(url)
    if (!u.success) return err('Not a GitHub link.', 'INVALID_URL')
    return toResult('GITHUB_OPEN_FAILED', async () => (await shell.openExternal(u.data), null))
  })
}
