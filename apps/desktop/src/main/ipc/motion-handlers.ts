import { ipcMain, shell } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { getProject } from '../services/projects/store'
import { ensureMotionRuntime, motionStatus } from '../services/motion/runtime'
import {
  createVideo,
  deleteVideo,
  listVideos,
  renameVideo,
  renderPath
} from '../services/motion/videos'
import { closeEditor, openEditor } from '../services/motion/editor-server'
import { exportVideo } from '../services/motion/export'
import { videoPoster } from '../services/motion/poster'
import { watchVideos } from '../services/motion/watch'
import { videoDir } from '../services/motion/paths'
import { VIDEO_ID } from '../services/motion/video-names'

const Id = z.string().uuid()
const Video = z.string().regex(VIDEO_ID)
const Name = z.string().min(1).max(200)
const Theme = z.enum(['light', 'dark'])
const RenderFile = z.string().regex(/^[\w .()-]{1,200}\.(mp4|webm|mov|gif)$/i)

/** Forge Motion: its video tools, the project's videos and the editor. */
export function registerMotionHandlers(): void {
  ipcMain.handle('motion:status', () => toResult('MOTION_STATUS_FAILED', motionStatus))
  ipcMain.handle('motion:install', () =>
    toResult('MOTION_INSTALL_FAILED', async () => {
      await ensureMotionRuntime()
      return null
    })
  )
  ipcMain.handle('motion:videos', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('MOTION_VIDEOS_FAILED', async () => {
      const root = (await getProject(p.data)).path
      watchVideos(p.data, root)
      return listVideos(root)
    })
  })
  ipcMain.handle('motion:create', (_e, projectId: unknown, name: unknown) => {
    const a = z.tuple([Id, Name]).safeParse([projectId, name])
    if (!a.success) return err('Give the video a name.', 'INVALID_VIDEO')
    return toResult('MOTION_CREATE_FAILED', async () =>
      createVideo((await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle('motion:rename', (_e, projectId: unknown, id: unknown, name: unknown) => {
    const a = z.tuple([Id, Video, Name]).safeParse([projectId, id, name])
    if (!a.success) return err('Give the video a name.', 'INVALID_VIDEO')
    return toResult('MOTION_RENAME_FAILED', async () => {
      await renameVideo((await getProject(a.data[0])).path, a.data[1], a.data[2])
      return null
    })
  })
  ipcMain.handle('motion:delete', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Video]).safeParse([projectId, id])
    if (!a.success) return err('Unknown video.', 'INVALID_VIDEO')
    return toResult('MOTION_DELETE_FAILED', async () => {
      closeEditor(a.data[0])
      await deleteVideo((await getProject(a.data[0])).path, a.data[1])
      return null
    })
  })
  ipcMain.handle('motion:open-editor', (_e, projectId: unknown, id: unknown, theme: unknown) => {
    const a = z.tuple([Id, Video, Theme]).safeParse([projectId, id, theme])
    if (!a.success) return err('Unknown video.', 'INVALID_VIDEO')
    return toResult('MOTION_EDITOR_FAILED', async () =>
      openEditor(a.data[0], (await getProject(a.data[0])).path, a.data[1], a.data[2])
    )
  })
  ipcMain.handle('motion:close-editor', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    closeEditor(p.data)
    return toResult('MOTION_CLOSE_FAILED', async () => null)
  })
  ipcMain.handle('motion:export', (_e, projectId: unknown, id: unknown, quality: unknown) => {
    const a = z
      .tuple([Id, Video, z.enum(['draft', 'delivery'])])
      .safeParse([projectId, id, quality])
    if (!a.success) return err('Unknown video.', 'INVALID_VIDEO')
    return toResult('MOTION_EXPORT_FAILED', async () => {
      const root = (await getProject(a.data[0])).path
      const name = (await listVideos(root)).find((v) => v.id === a.data[1])?.name ?? 'Forge Motion'
      return exportVideo(a.data[0], root, a.data[1], name, a.data[2])
    })
  })
  ipcMain.handle('motion:poster', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Video]).safeParse([projectId, id])
    if (!a.success) return err('Unknown video.', 'INVALID_VIDEO')
    return toResult('MOTION_POSTER_FAILED', async () =>
      videoPoster((await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle('motion:reveal', (_e, projectId: unknown, id: unknown, file: unknown) => {
    const a = z.tuple([Id, Video, RenderFile.optional()]).safeParse([projectId, id, file])
    if (!a.success) return err('Unknown video.', 'INVALID_VIDEO')
    return toResult('MOTION_REVEAL_FAILED', async () => {
      const root = (await getProject(a.data[0])).path
      shell.showItemInFolder(
        a.data[2] ? await renderPath(root, a.data[1], a.data[2]) : videoDir(root, a.data[1])
      )
      return null
    })
  })
}
