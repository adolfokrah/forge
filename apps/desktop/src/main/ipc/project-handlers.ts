import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject, listProjects } from '../services/projects/store'
import { moveToTrash, removeFromForge, renameProject } from '../services/projects/manage'
import {
  approveRunAndStart,
  canTrashProject,
  createProjectFromPrompt,
  openProjectFolder,
  revealProject
} from '../services/projects/open'
import { runApproval } from '../services/projects/setup'
import {
  cancelPick,
  clearPick,
  finishPick,
  goToPage,
  pickCount,
  pickElements
} from '../services/preview/inspect'
import {
  capturePreview,
  openPreviewInBrowser,
  previewPage,
  previewShot,
  previewStatusAndResume,
  runningUrl,
  startPreviewByHand,
  takeOverPreview
} from '../services/preview/control'

const Id = z.string().uuid()
const Prompt = z.string().trim().min(1).max(20_000)
const Frame = z.object({
  x: z.number().finite().min(0).max(20_000),
  y: z.number().finite().min(0).max(20_000),
  width: z.number().finite().min(1).max(20_000),
  height: z.number().finite().min(1).max(20_000)
})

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
    return toResult('PROJECT_REVEAL_FAILED', async () => (await revealProject(p.data), null))
  })
  ipcMain.handle('projects:can-trash', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_INFO_FAILED', () => canTrashProject(p.data))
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
    return toResult('PROJECT_CREATE_FAILED', () => createProjectFromPrompt(prompt.data))
  })

  ipcMain.handle('projects:open-folder', (e) =>
    toResult('PROJECT_OPEN_FAILED', () => openProjectFolder(e.sender))
  )

  ipcMain.handle('projects:run-approval', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('RUN_APPROVAL_FAILED', async () => runApproval(await getProject(id.data)))
  })

  ipcMain.handle('projects:approve-run', async (_e, rawId: unknown, rawPrint: unknown) => {
    const a = z.tuple([Id, z.string().regex(/^[0-9a-f]{64}$/)]).safeParse([rawId, rawPrint])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('RUN_APPROVAL_FAILED', async () => (await approveRunAndStart(...a.data), null))
  })

  ipcMain.handle('preview:status', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_STATUS_FAILED', () => previewStatusAndResume(id.data))
  })

  ipcMain.handle('preview:start', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_START_FAILED', async () => (await startPreviewByHand(id.data), null))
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
    return toResult('PREVIEW_CAPTURE_FAILED', () => capturePreview(e.sender, ...a.data))
  })

  ipcMain.handle('preview:page', async (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PAGE_FAILED', () => previewPage(e.sender, id.data))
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
    return toResult('PREVIEW_SHOT_FAILED', () => previewShot(id, page, k))
  })

  ipcMain.handle('preview:take-over', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_TAKE_OVER_FAILED', async () => (await takeOverPreview(id.data), null))
  })

  ipcMain.handle('preview:open-in-browser', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_OPEN_FAILED', async () => (await openPreviewInBrowser(id.data), null))
  })
}
