import { ipcMain, shell } from 'electron'
import { readdir } from 'fs/promises'
import { join } from 'path'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import type { IpcResult } from '@shared/ipc-types'
import { getProject, addProject } from '../services/projects/store'
import { projectsDir } from '../services/projects/paths'
import { slugify, uniqueSlug } from '../services/projects/naming'
import { isBusy } from '../services/agents/runner'
import {
  cancelSignIn,
  clearToken,
  getAccount,
  openInstallPage,
  startSignIn
} from '../services/github/auth'
import {
  abortMerge,
  cloneRepo,
  finishMerge,
  listOwners,
  listRepos,
  listReviews,
  publish,
  sendForReview,
  setAutoBackup,
  setMode,
  startAiMerge,
  sync,
  syncKeepMine,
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

  ipcMain.handle('github:sync', (_e, projectId: unknown, upload: unknown) =>
    projectAction('GITHUB_SYNC_FAILED', projectId, (id, dir) =>
      sync(id, dir, { upload: upload !== false })
    )
  )
  ipcMain.handle('github:set-mode', (_e, projectId: unknown, mode: unknown) => {
    const a = z.tuple([Id, z.enum(['direct', 'review'])]).safeParse([projectId, mode])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_MODE_FAILED', async () => (setMode(...a.data), null))
  })
  ipcMain.handle('github:keep-mine', (_e, projectId: unknown) =>
    projectAction('GITHUB_SYNC_FAILED', projectId, (id, dir) => syncKeepMine(id, dir))
  )
  ipcMain.handle('github:ai-merge', (_e, projectId: unknown) =>
    projectAction('GITHUB_SYNC_FAILED', projectId, (_id, dir) => startAiMerge(dir))
  )
  // Runs after the AI has finished, so it must not be blocked by isBusy.
  ipcMain.handle('github:finish-merge', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_SYNC_FAILED', async () =>
      finishMerge(id.data, (await getProject(id.data)).path)
    )
  })
  ipcMain.handle('github:abort-merge', (_e, projectId: unknown) =>
    projectAction(
      'GITHUB_SYNC_FAILED',
      projectId,
      async (_id, dir) => (await abortMerge(dir), null)
    )
  )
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
    return toResult('GITHUB_CLONE_FAILED', async () => {
      const name = f.data.split('/')[1]
      const root = projectsDir()
      const taken = new Set(await readdir(root).catch(() => [] as string[]))
      const dir = join(root, uniqueSlug(slugify(name), taken))
      await cloneRepo(f.data, dir)
      // The AI works out how to install and start it (see agent-instructions.md).
      return addProject(name, dir, { needsSetup: true })
    })
  })

  ipcMain.handle('github:review', (_e, projectId: unknown, opts: unknown) => {
    const o = z
      .object({ title: z.string().trim().min(1).max(200), note: z.string().max(5000) })
      .safeParse(opts)
    if (!o.success) return err('Give the review a title.', 'INVALID_REVIEW')
    return projectAction('GITHUB_REVIEW_FAILED', projectId, (id, dir) =>
      sendForReview(id, dir, o.data)
    )
  })
  ipcMain.handle('github:reviews', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('GITHUB_REVIEWS_FAILED', async () =>
      listReviews((await getProject(id.data)).path)
    )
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
