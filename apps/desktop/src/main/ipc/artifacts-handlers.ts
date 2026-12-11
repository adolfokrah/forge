import { ipcMain } from 'electron'
import { z } from 'zod'
import { err, toResult } from '../lib/result'
import { getProject } from '../services/projects/store'
import { capture, siteComponents } from '../services/preview/inspect'
import { previewStatus } from '../services/preview/dev-server'
import { componentsSynced, detachInstance, setInstanceAttr } from '../services/artifacts/components'
import { writeProjectFile } from '../services/files/safe-write'
import {
  FRAME_ID,
  deleteArtifact,
  duplicateArtifact,
  listArtifacts,
  newArtifact,
  frameVersions,
  restoreVersion,
  listAssets,
  styleVars,
  styleApplied,
  changePages,
  setStyleVar,
  lookingAt,
  restoreArtifact,
  updateArtifact,
  moveArtifacts,
  arrangeArtifacts,
  tidyPage,
  writeBrief
} from '../services/artifacts/artifacts'

const Id = z.string().uuid()
const Frame = z.string().regex(FRAME_ID)
const Note = z.object({
  id: z.string().max(64),
  kind: z.enum(['animation', 'rule', 'comment']),
  x: z.number().finite(),
  y: z.number().finite(),
  text: z.string().max(2000)
})
const Patch = z
  .object({
    x: z.number().finite().optional(),
    y: z.number().finite().optional(),
    h: z.number().min(100).max(20000).optional(),
    w: z.number().min(320).max(2560).optional(),
    fixed: z.boolean().optional(),
    page: z
      .string()
      .regex(/^[a-z0-9][a-z0-9-]{0,60}$/)
      .optional(),
    notes: z.array(Note).max(100).optional(),
    build: z
      .object({ state: z.enum(['building', 'built']), at: z.string().max(40) })
      .nullable()
      .optional()
  })
  .strict()

const Rect = z.object({
  x: z.number().min(0).max(20000),
  y: z.number().min(0).max(20000),
  width: z.number().min(1).max(20000),
  height: z.number().min(1).max(20000)
})

export function registerArtifactsHandlers(): void {
  // A picture of part of Forge's own window (a frame, or an element in one) for a chat chip.
  ipcMain.handle('artifacts:capture', (e, rect: unknown) => {
    const r = Rect.safeParse(rect)
    if (!r.success) return err('Nothing to capture.', 'INVALID_RECT')
    return toResult('ARTIFACTS_CAPTURE_FAILED', () =>
      capture(e.sender, {
        x: Math.round(r.data.x),
        y: Math.round(r.data.y),
        width: Math.round(r.data.width),
        height: Math.round(r.data.height)
      })
    )
  })
  ipcMain.handle('artifacts:list', (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_LIST_FAILED', async () =>
      listArtifacts(p.data, (await getProject(p.data)).path)
    )
  })
  ipcMain.handle('artifacts:update', (_e, projectId: unknown, id: unknown, patch: unknown) => {
    const a = z.tuple([Id, Frame, Patch]).safeParse([projectId, id, patch])
    if (!a.success) return err('That change could not be saved.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_UPDATE_FAILED', async () => {
      await updateArtifact((await getProject(a.data[0])).path, a.data[1], a.data[2])
      return null
    })
  })
  ipcMain.handle('artifacts:delete', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, id])
    if (!a.success) return err('Unknown frame.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_DELETE_FAILED', async () => {
      await deleteArtifact((await getProject(a.data[0])).path, a.data[1])
      return null
    })
  })
  ipcMain.handle('artifacts:restore', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, id])
    if (!a.success) return err('Unknown frame.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_RESTORE_FAILED', async () => {
      await restoreArtifact((await getProject(a.data[0])).path, a.data[1])
      return null
    })
  })
  // A frame's saved versions, and putting one back.
  ipcMain.handle('artifacts:versions', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, id])
    if (!a.success) return err('Unknown frame.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_VERSIONS_FAILED', async () =>
      frameVersions((await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle(
    'artifacts:restore-version',
    (_e, projectId: unknown, id: unknown, at: unknown) => {
      const a = z.tuple([Id, Frame, z.number().int().positive()]).safeParse([projectId, id, at])
      if (!a.success) return err('Unknown version.', 'INVALID_ARTIFACT')
      return toResult('ARTIFACTS_RESTORE_VERSION_FAILED', async () => {
        await restoreVersion((await getProject(a.data[0])).path, a.data[1], a.data[2])
        return null
      })
    }
  )
  // The site's style: its variables, and changing one (every frame follows).
  ipcMain.handle('artifacts:style-vars', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_STYLE_FAILED', async () =>
      styleVars((await getProject(id.data)).path)
    )
  })
  ipcMain.handle(
    'artifacts:set-style-var',
    (_e, projectId: unknown, name: unknown, value: unknown) => {
      const a = z
        .tuple([Id, z.string().max(42), z.string().max(200)])
        .safeParse([projectId, name, value])
      if (!a.success) return err('That style value is not valid.', 'INVALID_STYLE')
      return toResult('ARTIFACTS_STYLE_FAILED', async () => {
        await setStyleVar((await getProject(a.data[0])).path, a.data[1], a.data[2])
        return null
      })
    }
  )
  // The project's images and the ones saved for frames.
  ipcMain.handle('artifacts:assets', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_ASSETS_FAILED', async () =>
      listAssets((await getProject(id.data)).path)
    )
  })
  ipcMain.handle('artifacts:duplicate', (_e, projectId: unknown, id: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, id])
    if (!a.success) return err('Unknown frame.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_DUPLICATE_FAILED', async () =>
      duplicateArtifact((await getProject(a.data[0])).path, a.data[1])
    )
  })
  const Point = z.object({ x: z.number().finite(), y: z.number().finite() })
  const PageId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/)
  ipcMain.handle(
    'artifacts:new',
    (_e, projectId: unknown, size: unknown, at: unknown, page: unknown) => {
      const a = z
        .tuple([
          Id,
          z.enum(['desktop', 'tablet', 'phone', 'section']),
          Point.optional(),
          PageId.optional()
        ])
        .safeParse([projectId, size, at, page])
      if (!a.success) return err('Unknown frame size.', 'INVALID_ARTIFACT')
      return toResult('ARTIFACTS_NEW_FAILED', async () =>
        newArtifact((await getProject(a.data[0])).path, a.data[1], a.data[2], a.data[3])
      )
    }
  )
  // Frames to another page (Move to, or cut and paste), with their notes.
  ipcMain.handle(
    'artifacts:move',
    (_e, projectId: unknown, ids: unknown, page: unknown, at: unknown) => {
      const a = z
        .tuple([Id, z.array(Frame).min(1).max(500), PageId, Point.optional()])
        .safeParse([projectId, ids, page, at])
      if (!a.success) return err('Those frames could not be moved.', 'INVALID_ARTIFACT')
      return toResult('ARTIFACTS_MOVE_FAILED', async () => {
        await moveArtifacts((await getProject(a.data[0])).path, a.data[1], a.data[2], a.data[3])
        return null
      })
    }
  )
  // Tidy up a page (returns where its frames were, for Undo), or put frames at places.
  ipcMain.handle('artifacts:tidy', (_e, projectId: unknown, page: unknown) => {
    const a = z.tuple([Id, PageId]).safeParse([projectId, page])
    if (!a.success) return err('Unknown page.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_TIDY_FAILED', async () =>
      tidyPage((await getProject(a.data[0])).path, a.data[1])
    )
  })
  ipcMain.handle('artifacts:arrange', (_e, projectId: unknown, positions: unknown) => {
    const a = z.tuple([Id, z.record(Frame, Point)]).safeParse([projectId, positions])
    if (!a.success) return err('Those places could not be saved.', 'INVALID_ARTIFACT')
    return toResult('ARTIFACTS_ARRANGE_FAILED', async () =>
      arrangeArtifacts((await getProject(a.data[0])).path, a.data[1])
    )
  })
  // Where the board is looking, so frames the AI makes land nearby.
  ipcMain.on('artifacts:looking', (_e, projectId: unknown, at: unknown, page: unknown) => {
    const a = z.tuple([Id, Point, PageId.optional()]).safeParse([projectId, at, page])
    if (a.success) lookingAt(a.data[0], a.data[1], a.data[2])
  })
  // The board's pages: add, rename, set the site address, reorder, remove.
  ipcMain.handle('artifacts:pages', (_e, projectId: unknown, change: unknown) => {
    const Change = z.discriminatedUnion('op', [
      z.object({ op: z.literal('add'), name: z.string().max(60) }),
      z.object({ op: z.literal('rename'), id: PageId, name: z.string().max(60) }),
      z.object({ op: z.literal('route'), id: PageId, route: z.string().max(200) }),
      z.object({ op: z.literal('icon'), id: PageId, icon: z.string().regex(/^[a-z0-9-]{0,40}$/) }),
      z.object({ op: z.literal('order'), ids: z.array(PageId).max(100) }),
      z.object({ op: z.literal('remove'), id: PageId })
    ])
    const a = z.tuple([Id, Change]).safeParse([projectId, change])
    if (!a.success) return err('That page change is not valid.', 'INVALID_PAGE')
    return toResult('ARTIFACTS_PAGES_FAILED', async () =>
      changePages((await getProject(a.data[0])).path, a.data[1])
    )
  })
  // A component instance in a frame: change its variant or a property, or detach it.
  const CName = z.string().regex(/^[a-z][a-z0-9-]{0,40}$/)
  ipcMain.handle(
    'artifacts:instance',
    (_e, projectId: unknown, frame: unknown, name: unknown, index: unknown, change: unknown) => {
      const Change = z.discriminatedUnion('op', [
        z.object({
          op: z.literal('set'),
          attr: z.string().regex(/^[a-z][a-z0-9_-]{0,30}$/i),
          value: z.string().max(2000).nullable()
        }),
        z.object({ op: z.literal('detach'), html: z.string().max(200_000) })
      ])
      const a = z
        .tuple([Id, Frame, CName, z.number().int().min(0).max(10_000), Change])
        .safeParse([projectId, frame, name, index, change])
      if (!a.success) return err('That component change is not valid.', 'INVALID_INSTANCE')
      return toResult('ARTIFACTS_INSTANCE_FAILED', async () => {
        const [pid, f, n, i, c] = a.data
        const dir = (await getProject(pid)).path
        if (c.op === 'set') await setInstanceAttr(dir, f, n, i, c.attr, c.value)
        else await detachInstance(dir, f, n, i, c.html)
        return null
      })
    }
  )
  // Reads the site's components as the preview draws them, for the AI to rebuild; saved
  // in a brief file. Null when the preview isn't showing (the AI then reads the code only).
  ipcMain.handle('artifacts:read-site-components', (e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_READ_SITE_FAILED', async () => {
      const dir = (await getProject(id.data)).path
      const status = previewStatus(id.data)
      if (status.state !== 'running') return null
      const found = await siteComponents(e.sender, status.url)
      if (!found) return null
      const file = '.forge/artifacts/briefs/site-components.json'
      await writeProjectFile(dir, file, JSON.stringify(found, null, 1))
      const kinds = Object.entries((found.found ?? {}) as Record<string, unknown[]>).map(
        ([k, v]) => `${k} ×${v.length}`
      )
      return { file, page: String(found.page ?? '/'), kinds }
    })
  })
  // The style changes are on the site now (after an apply or a build that carried them).
  ipcMain.handle('artifacts:style-applied', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_STYLE_FAILED', async () => {
      await styleApplied((await getProject(id.data)).path)
      return null
    })
  })
  // The board's components and the site match now (pulled from or applied to the site).
  ipcMain.handle('artifacts:components-synced', (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('ARTIFACTS_COMPONENTS_FAILED', async () => {
      await componentsSynced((await getProject(id.data)).path)
      return null
    })
  })
  ipcMain.handle(
    'artifacts:brief',
    (_e, projectId: unknown, ids: unknown, ask: unknown, applyStyle: unknown) => {
      const a = z
        .tuple([Id, z.array(Frame).min(1).max(20), z.string().max(4000), z.boolean().optional()])
        .safeParse([projectId, ids, ask, applyStyle])
      if (!a.success) return err('Pick a frame to build.', 'INVALID_ARTIFACT')
      return toResult('ARTIFACTS_BRIEF_FAILED', async () => {
        const project = await getProject(a.data[0])
        const { frames } = await listArtifacts(project.id, project.path)
        return writeBrief(project.path, a.data[1], a.data[2], frames, a.data[3] ?? false)
      })
    }
  )
}
