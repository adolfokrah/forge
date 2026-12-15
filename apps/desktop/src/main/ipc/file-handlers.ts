import { readFile, stat } from 'fs/promises'
import { ipcMain, shell } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject } from '../services/projects/store'
import { fileTree, readProjectFile, watchProject } from '../services/files/files'
import { mediaFile } from '../services/agents/media/watch'

// The Code tab is read only: there is deliberately no write channel.

const Id = z.string().uuid()
const RelPath = z.string().min(1).max(1000)

export function registerFileHandlers(): void {
  ipcMain.handle('files:tree', async (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('FILE_TREE_FAILED', async () => {
      const project = await getProject(p.data)
      watchProject(project.id, project.path)
      return fileTree(project.path)
    })
  })

  ipcMain.handle('files:read', async (_e, projectId: unknown, path: unknown) => {
    const a = z.tuple([Id, RelPath]).safeParse([projectId, path])
    if (!a.success) return err('Invalid file.', 'INVALID_PATH')
    return toResult('FILE_READ_FAILED', async () =>
      readProjectFile((await getProject(a.data[0])).path, a.data[1])
    )
  })

  // A sound's bytes, for the chat to draw its real waveform. Only the project's media files
  // (mediaFile checks), and not huge ones.
  ipcMain.handle('files:read-media', async (_e, projectId: unknown, path: unknown) => {
    const a = z.tuple([Id, RelPath]).safeParse([projectId, path])
    if (!a.success) return err('Invalid file.', 'INVALID_PATH')
    return toResult('MEDIA_READ_FAILED', async () => {
      const file = await mediaFile((await getProject(a.data[0])).path, a.data[1])
      if ((await stat(file)).size > 50 * 1024 * 1024)
        throw new Error('That sound is too big to draw.')
      return new Uint8Array(await readFile(file))
    })
  })

  ipcMain.handle('files:open-media', async (_e, projectId: unknown, path: unknown) => {
    const a = z.tuple([Id, RelPath]).safeParse([projectId, path])
    if (!a.success) return err('Invalid file.', 'INVALID_PATH')
    return toResult('MEDIA_OPEN_FAILED', async () => {
      const failed = await shell.openPath(
        await mediaFile((await getProject(a.data[0])).path, a.data[1])
      )
      if (failed) throw new Error(failed)
      return null
    })
  })
}
