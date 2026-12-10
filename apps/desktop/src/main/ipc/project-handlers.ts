import { BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { pageShot, savedShot } from '../services/preview/page-shot'
import { access } from 'fs/promises'
import { basename, join } from 'path'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getUserEnv } from '../services/agents/shell-env'
import { addProject, getProject, listProjects } from '../services/projects/store'
import { nameFromPrompt } from '../services/projects/naming'
import {
  isForgeFolder,
  moveToTrash,
  removeFromForge,
  renameProject
} from '../services/projects/manage'
import { scaffoldProject } from '../services/projects/scaffold'
import { approveRun, approveStart, prepareProject, runApproval } from '../services/projects/setup'
import { previewStatus, releaseAttached } from '../services/preview/dev-server'
import {
  capture,
  cancelPick,
  clearPick,
  finishPick,
  goToPage,
  pageInfo,
  pickCount,
  pickElements
} from '../services/preview/inspect'
import { getAppSettings } from '../services/settings/app-settings'

const Id = z.string().uuid()
const Prompt = z.string().trim().min(1).max(20_000)
const Frame = z.object({
  x: z.number().finite().min(0).max(20_000),
  y: z.number().finite().min(0).max(20_000),
  width: z.number().finite().min(1).max(20_000),
  height: z.number().finite().min(1).max(20_000)
})

function runningUrl(projectId: string): string {
  const status = previewStatus(projectId)
  if (status.state !== 'running') throw new Error('The preview is not running yet.')
  return status.url
}

/** Projects whose preview the person started by hand this session (auto-start is off). */
const started = new Set<string>()

export function registerProjectHandlers(): void {
  ipcMain.handle('projects:list', () => toResult('PROJECT_LIST_FAILED', listProjects))

  ipcMain.handle('projects:rename', (_e, id: unknown, name: unknown) => {
    const a = z.tuple([Id, z.string().max(200)]).safeParse([id, name])
    if (!a.success) return err('Give the project a name.', 'INVALID_NAME')
    return toResult('PROJECT_RENAME_FAILED', () => renameProject(...a.data))
  })
  ipcMain.handle('projects:reveal', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_REVEAL_FAILED', async () => {
      shell.showItemInFolder((await getProject(p.data)).path)
      return null
    })
  })
  ipcMain.handle('projects:can-trash', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_INFO_FAILED', async () =>
      isForgeFolder((await getProject(p.data)).path)
    )
  })
  ipcMain.handle('projects:remove', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_REMOVE_FAILED', async () => (await removeFromForge(p.data), null))
  })
  ipcMain.handle('projects:trash', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_TRASH_FAILED', async () => (await moveToTrash(p.data), null))
  })

  ipcMain.handle('projects:create', async (_e, raw: unknown) => {
    const prompt = Prompt.safeParse(raw)
    if (!prompt.success) return err('Describe what you want to build first.', 'INVALID_PROMPT')
    return toResult('PROJECT_CREATE_FAILED', async () => {
      const name = nameFromPrompt(prompt.data)
      const dir = await scaffoldProject(name, await getUserEnv())
      const project = await addProject(name, dir)
      void prepareProject(project)
      return project
    })
  })

  ipcMain.handle('projects:open-folder', (e) =>
    toResult('PROJECT_OPEN_FAILED', async () => {
      const win = BrowserWindow.fromWebContents(e.sender)
      const pick = await dialog.showOpenDialog(win!, {
        title: 'Open a project',
        properties: ['openDirectory']
      })
      const dir = pick.filePaths[0]
      if (pick.canceled || !dir) return null
      await access(join(dir, 'package.json')).catch(() => {
        throw new Error('That folder is not a website project (no package.json found).')
      })
      const project = await addProject(basename(dir), dir)
      // The person picked this folder, so how it starts is theirs to run.
      await approveStart(project)
      void prepareProject(project)
      return project
    })
  )

  ipcMain.handle('projects:run-approval', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('RUN_APPROVAL_FAILED', async () => runApproval(await getProject(id.data)))
  })

  ipcMain.handle('projects:approve-run', async (_e, rawId: unknown, rawPrint: unknown) => {
    const a = z.tuple([Id, z.string().regex(/^[0-9a-f]{64}$/)]).safeParse([rawId, rawPrint])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('RUN_APPROVAL_FAILED', async () => {
      const project = await getProject(a.data[0])
      await approveRun(project, a.data[1])
      void prepareProject(await getProject(project.id))
      return null
    })
  })

  ipcMain.handle('preview:status', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_STATUS_FAILED', async () => {
      const status = previewStatus(id.data)
      // Reopening a project (or restarting Forge) brings its preview back, unless the
      // person turned that off in Settings: then it waits for the Start button.
      if (status.state === 'stopped' && (getAppSettings().autoStartPreview || started.has(id.data)))
        void prepareProject(await getProject(id.data))
      return status
    })
  })

  ipcMain.handle('preview:start', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_START_FAILED', async () => {
      started.add(id.data)
      void prepareProject(await getProject(id.data))
      return null
    })
  })

  ipcMain.handle('preview:pick', async (e, projectId: unknown, frame: unknown, multi: unknown) => {
    const a = z.tuple([Id, Frame, z.boolean()]).safeParse([projectId, frame, multi === true])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () =>
      pickElements(e.sender, runningUrl(a.data[0]), a.data[1], a.data[2])
    )
  })

  ipcMain.handle('preview:pick-finish', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult(
      'PREVIEW_PICK_FAILED',
      async () => (await finishPick(e.sender, runningUrl(id.data)), null)
    )
  })

  ipcMain.handle('preview:pick-count', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', () => pickCount(e.sender, runningUrl(id.data)))
  })

  ipcMain.handle('preview:pick-clear', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () => {
      await clearPick(e.sender, runningUrl(id.data))
      return null
    })
  })

  ipcMain.handle('preview:pick-cancel', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () => {
      await cancelPick(e.sender, runningUrl(id.data))
      return null
    })
  })

  ipcMain.handle('preview:capture', async (e, projectId: unknown, frame: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, frame])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_CAPTURE_FAILED', async () => {
      runningUrl(a.data[0])
      const f = a.data[1]
      return capture(e.sender, {
        x: Math.round(f.x),
        y: Math.round(f.y),
        width: Math.round(f.width),
        height: Math.round(f.height)
      })
    })
  })

  ipcMain.handle('preview:page', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PAGE_FAILED', async () => {
      const status = previewStatus(id.data)
      return status.state === 'running' ? pageInfo(e.sender, status.url) : null
    })
  })

  ipcMain.handle('preview:go', async (e, projectId: unknown, path: unknown) => {
    const a = z
      .tuple([
        Id,
        z
          .string()
          .regex(/^\/[^\s]*$/)
          .max(500)
      ])
      .safeParse([projectId, path])
    if (!a.success) return err('That page address is not valid.', 'INVALID_PATH')
    return toResult('PREVIEW_GO_FAILED', async () => {
      await goToPage(e.sender, runningUrl(a.data[0]), a.data[1])
      return null
    })
  })

  // A picture of a page, for the preview card the chat shows after a build.
  ipcMain.handle('preview:shot', async (_e, projectId: unknown, path: unknown, key: unknown) => {
    const a = z
      .tuple([
        Id,
        z
          .string()
          .regex(/^\/[^\s]*$/)
          .max(500),
        z.string().regex(/^[a-z0-9]{8,64}$/)
      ])
      .safeParse([projectId, path, key])
    if (!a.success) return err('That page address is not valid.', 'INVALID_PATH')
    const [id, page, k] = a.data
    // A card that has its picture keeps it, even when the preview isn't running.
    return toResult('PREVIEW_SHOT_FAILED', async () => {
      const saved = await savedShot(k)
      return saved ?? pageShot(runningUrl(id), page, k)
    })
  })

  ipcMain.handle('preview:take-over', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_TAKE_OVER_FAILED', async () => {
      const project = await getProject(id.data)
      await releaseAttached(project.id, project.path)
      void prepareProject(await getProject(project.id), { attach: false })
      return null
    })
  })

  ipcMain.handle('preview:open-in-browser', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_OPEN_FAILED', async () => {
      const status = previewStatus(id.data)
      if (status.state !== 'running') throw new Error('The preview is not running yet.')
      // Only the local preview address is ever opened from here.
      if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/.test(status.url))
        throw new Error('Unexpected preview address.')
      await shell.openExternal(status.url)
      return null
    })
  })
}
