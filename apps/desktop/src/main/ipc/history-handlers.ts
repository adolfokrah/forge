import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject } from '../services/projects/store'
import { isBusy } from '../services/agents/runner'
import {
  listVersions,
  restoreVersion,
  saveVersion,
  versionDiff,
  versionFiles
} from '../services/history/git'
import { baseFile, projectChanges } from '../services/history/changes'
import { previewVersion, stopPreviewOfVersion } from '../services/preview/version-actions'

const Id = z.string().uuid()
const Hash = z.string().regex(/^[0-9a-f]{7,40}$/)
const RelPath = z.string().min(1).max(1000)

export function registerHistoryHandlers(): void {
  // The Code tab's change markers: what changed since a version, and a file as it was then.
  ipcMain.handle('changes:list', async (_e, projectId: unknown, base: unknown) => {
    const a = z.tuple([Id, z.enum(['reply', 'saved'])]).safeParse([projectId, base])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('CHANGES_LIST_FAILED', async () =>
      projectChanges((await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle(
    'changes:base-file',
    async (_e, projectId: unknown, base: unknown, path: unknown) => {
      const a = z
        .tuple([Id, z.string().regex(/^[0-9a-f]{40}$/), RelPath])
        .safeParse([projectId, base, path])
      if (!a.success) return err('Unknown file.', 'INVALID_FILE')
      return toResult('CHANGES_FILE_FAILED', async () =>
        baseFile((await getProject(a.data[0])).path, a.data[1], a.data[2])
      )
    }
  )

  ipcMain.handle('history:list', async (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('HISTORY_LIST_FAILED', async () =>
      listVersions((await getProject(p.data)).path)
    )
  })

  ipcMain.handle('history:files', async (_e, projectId: unknown, hash: unknown) => {
    const a = z.tuple([Id, Hash]).safeParse([projectId, hash])
    if (!a.success) return err('Unknown version.', 'INVALID_VERSION')
    return toResult('HISTORY_FILES_FAILED', async () =>
      versionFiles((await getProject(a.data[0])).path, a.data[1])
    )
  })

  ipcMain.handle('history:diff', async (_e, projectId: unknown, hash: unknown, path: unknown) => {
    const a = z.tuple([Id, Hash, RelPath]).safeParse([projectId, hash, path])
    if (!a.success) return err('Unknown version.', 'INVALID_VERSION')
    return toResult('HISTORY_DIFF_FAILED', async () =>
      versionDiff((await getProject(a.data[0])).path, a.data[1], a.data[2])
    )
  })

  ipcMain.handle('history:preview-start', async (_e, projectId: unknown, hash: unknown) => {
    const a = z.tuple([Id, Hash]).safeParse([projectId, hash])
    if (!a.success) return err('Unknown version.', 'INVALID_VERSION')
    return toResult('HISTORY_PREVIEW_FAILED', () => previewVersion(...a.data))
  })

  ipcMain.handle('history:preview-stop', async (_e, projectId: unknown, hash: unknown) => {
    const a = z.tuple([Id, Hash]).safeParse([projectId, hash])
    if (!a.success) return err('Unknown version.', 'INVALID_VERSION')
    return toResult(
      'HISTORY_PREVIEW_FAILED',
      async () => (await stopPreviewOfVersion(...a.data), null)
    )
  })

  ipcMain.handle('history:restore', async (_e, projectId: unknown, hash: unknown) => {
    const a = z.tuple([Id, Hash]).safeParse([projectId, hash])
    if (!a.success) return err('Unknown version.', 'INVALID_VERSION')
    if (isBusy(a.data[0])) return err('Wait for Forge to finish before restoring.', 'BUSY')
    return toResult('HISTORY_RESTORE_FAILED', async () =>
      restoreVersion((await getProject(a.data[0])).path, a.data[0], a.data[1])
    )
  })

  // "Save versions automatically" is off: the person saves a version from History.
  ipcMain.handle('history:save', async (_e, projectId: unknown, title: unknown) => {
    const a = z.tuple([Id, z.string().trim().max(100)]).safeParse([projectId, title])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    if (isBusy(a.data[0])) return err('Wait for Forge to finish before saving.', 'BUSY')
    return toResult('HISTORY_SAVE_FAILED', async () =>
      saveVersion((await getProject(a.data[0])).path, a.data[0], a.data[1] || 'Saved changes')
    )
  })
}
