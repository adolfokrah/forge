import { ipcMain, type WebContents } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject, listProjects } from '../services/projects/store'
import { moveToTrash, removeFromForge, renameProject } from '../services/projects/manage'
import {
  addFolderProject,
  approveRunAndStart,
  canTrashProject,
  createProjectFromPrompt,
  openProjectFolder,
  pickProjectFolder,
  revealProject
} from '../services/projects/open'
import { runApproval } from '../services/projects/setup'
import { projectFavicon } from '../services/projects/favicon'
import {
  closeTab,
  newTab,
  previewRect,
  previewTabState,
  previewContents,
  showSiteTab,
  showTabOnSite,
  siteContents,
  switchTab,
  tabGo,
  tabNav,
  previewSnapshot,
  openTab,
  previewWindowBox,
  setPreviewView
} from '../services/preview/preview-view'
import { isLocalOrigin } from '@shared/local-origin'
import { placePickBar, setPickBarState } from '../services/preview/pick-bar'
import {
  cancelPick,
  clearPick,
  finishPick,
  goToPage,
  scrollToPageSection,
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
import { phonePageUrl } from '../services/mobile/phone-page'
import { restartApp, showAppWindow } from '../services/preview/app-window-control'
import { projectApps } from '../services/mobile/apps'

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
  ipcMain.handle('projects:favicon', (_e, id: unknown) => {
    const p = Id.safeParse(id)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PROJECT_INFO_FAILED', () => projectFavicon(p.data))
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

  ipcMain.handle('projects:create', async (_e, raw: unknown, kindRaw: unknown) => {
    const prompt = Prompt.safeParse(raw)
    if (!prompt.success) return err('Describe what you want to build first.', 'INVALID_PROMPT')
    const kind = z
      .enum(['web', 'motion', 'mobile', 'desktop', 'design'])
      .default('web')
      .safeParse(kindRaw ?? undefined)
    if (!kind.success) return err('Choose what to create first.', 'INVALID_KIND')
    return toResult('PROJECT_CREATE_FAILED', () => createProjectFromPrompt(prompt.data, kind.data))
  })

  // The folder is picked now and added when the person sends their prompt.
  ipcMain.handle('projects:pick-folder', (e) =>
    toResult('PROJECT_PICK_FAILED', () => pickProjectFolder(e.sender))
  )
  ipcMain.handle('projects:add-folder', (_e, raw: unknown) => {
    const path = z.string().trim().min(1).max(4096).safeParse(raw)
    if (!path.success) return err('Choose a folder first.', 'INVALID_FOLDER')
    return toResult('PROJECT_OPEN_FAILED', () => addFolderProject(path.data))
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

  ipcMain.handle('mobile:page', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('MOBILE_PAGE_FAILED', () => phonePageUrl(id.data))
  })

  ipcMain.handle('mobile:apps', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('MOBILE_APPS_FAILED', async () => projectApps(await getProject(id.data)))
  })

  ipcMain.handle('preview:start', async (_e, raw: unknown) => {
    const id = Id.safeParse(raw)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_START_FAILED', async () => (await startPreviewByHand(id.data), null))
  })

  ipcMain.handle('preview:app-window', async (_e, rawId: unknown, rawAction: unknown) => {
    const id = Id.safeParse(rawId)
    const action = z.enum(['show', 'restart']).safeParse(rawAction)
    if (!id.success || !action.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('APP_WINDOW_FAILED', async () =>
      action.data === 'show' ? showAppWindow(id.data) : restartApp(id.data)
    )
  })

  // The preview's browser view: where it goes, whether it shows, which site (Reload: home).
  ipcMain.handle('preview:view', (_e, state: unknown) => {
    const a = ViewState.safeParse(state)
    if (!a.success) return err('Unknown preview state.', 'INVALID_STATE')
    return toResult('PREVIEW_VIEW_FAILED', async () => (setPreviewView(a.data), null))
  })
  // The preview's current tabs, for a renderer that has just (re)mounted.
  ipcMain.handle('preview:tabs', () =>
    toResult('PREVIEW_TABS_FAILED', async () => previewTabState())
  )
  // Select's bar floating over the preview: shown while Select runs, with its count.
  ipcMain.handle('preview:pick-bar', (_e, state: unknown) => {
    const a = PickBarState.safeParse(state)
    if (!a.success) return err('Unknown Select state.', 'INVALID_STATE')
    return toResult('PREVIEW_PICK_BAR_FAILED', async () => {
      setPickBarState(a.data)
      await placePickBar(previewWindowBox())
      return null
    })
  })
  // The person's clicks on the preview's tab strip.
  ipcMain.handle('preview:tab', (_e, action: unknown, id: unknown) => {
    const a = z
      .tuple([
        z.enum(['new', 'switch', 'close', 'back', 'forward', 'reload', 'site']),
        z.number().int().min(0)
      ])
      .safeParse([action, id])
    if (!a.success) return err('Unknown tab.', 'INVALID_TAB')
    return toResult('PREVIEW_TAB_FAILED', async () => {
      const [what, tab] = a.data
      if (what === 'new') newTab()
      else if (what === 'site') showSiteTab()
      else if (what === 'switch') switchTab(tab)
      else if (what === 'close') closeTab(tab)
      else tabNav(what)
      return null
    })
  })
  // A page Forge opens in a tab of its own (a mobile app's QR code page), shown or behind.
  ipcMain.handle('preview:tab-open', (_e, url: unknown, behind: unknown) => {
    const a = z.tuple([z.string().url().max(2048), z.boolean()]).safeParse([url, behind])
    if (!a.success || !isLocalOrigin(a.data[0]))
      return err('That page can’t be opened.', 'INVALID_URL')
    return toResult('PREVIEW_TAB_OPEN_FAILED', async () => openTab(...a.data))
  })
  // An address typed in a tab's address field.
  ipcMain.handle('preview:tab-go', (_e, id: unknown, typed: unknown) => {
    const a = z
      .tuple([z.number().int().min(1), z.string().trim().min(1).max(2048)])
      .safeParse([id, typed])
    if (!a.success) return err('Type an address.', 'INVALID_ADDRESS')
    return toResult('PREVIEW_TAB_FAILED', async () => {
      if (!tabGo(...a.data)) throw new Error('Forge only opens https pages in tabs.')
      return null
    })
  })
  // A still picture of the preview, shown while Forge's menus or a drawing cover it.
  ipcMain.handle('preview:snapshot', () =>
    toResult('PREVIEW_SNAPSHOT_FAILED', () => previewSnapshot())
  )

  ipcMain.handle('preview:pick', async (_e, projectId: unknown, frame: unknown, multi: unknown) => {
    const a = z.tuple([Id, Frame, z.boolean()]).safeParse([projectId, frame, multi === true])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () =>
      pickElements(...pickTarget(a.data[0]), previewRect(), a.data[2])
    )
  })

  ipcMain.handle('preview:pick-finish', async (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult(
      'PREVIEW_PICK_FAILED',
      async () => (await finishPick(...pickTarget(id.data)), null)
    )
  })

  ipcMain.handle('preview:pick-count', async (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', () => pickCount(...pickTarget(id.data)))
  })

  ipcMain.handle('preview:pick-clear', async (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () => {
      await clearPick(...pickTarget(id.data))
      return null
    })
  })

  ipcMain.handle('preview:pick-cancel', async (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PICK_FAILED', async () => {
      await cancelPick(...pickTarget(id.data))
      return null
    })
  })

  ipcMain.handle('preview:capture', async (e, projectId: unknown, frame: unknown) => {
    const a = z.tuple([Id, Frame]).safeParse([projectId, frame])
    if (!a.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_CAPTURE_FAILED', () => capturePreview(e.sender, ...a.data))
  })

  ipcMain.handle('preview:page', async (_e, projectId: unknown) => {
    const id = Id.safeParse(projectId)
    if (!id.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('PREVIEW_PAGE_FAILED', async () => {
      const view = siteContents()
      return view ? previewPage(view, id.data) : null
    })
  })

  ipcMain.handle('preview:go', async (_e, projectId: unknown, path: unknown) => {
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
      // A tab already on the site goes there (its address follows); else a new tab opens it.
      const [id, path] = a.data
      const site = runningUrl(id)
      const page = new URL(path, site)
      if (page.origin !== new URL(site).origin) throw new Error('That page is not on the site.')
      const onSite = showTabOnSite(site)
      if (onSite) await goToPage(onSite, site, path)
      else if (openTab(page.href) === null) throw new Error('The preview is not showing yet.')
      else {
        const opened = previewContents()
        if (opened) await scrollToPageSection(opened, site, path)
      }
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

const ViewState = z.object({
  url: z.string().url().max(2048).nullable(),
  bounds: z
    .object({
      x: z.number().finite(),
      y: z.number().finite(),
      width: z.number().finite().min(0),
      height: z.number().finite().min(0)
    })
    .nullable(),
  visible: z.boolean(),
  reload: z.number().int().min(0),
  scope: z.string().max(100)
})

const PickBarState = z.object({
  visible: z.boolean(),
  text: z.string().max(200),
  count: z.number().int().min(0).max(10_000),
  dark: z.boolean()
})

/**
 * Where Select and Annotate work: the tab showing, when it's a page on this computer (the
 * person opened localhost in a browser tab), else the site's own tab. With its address, so
 * only that page's frames are touched.
 */
function pickTarget(projectId: string): [WebContents, string] {
  const shown = previewContents()
  const at = shown?.getURL() ?? ''
  if (shown && isLocalOrigin(at)) return [shown, at]
  return [siteView(), runningUrl(projectId)]
}

/** The site's tab, shown (Select and going to a page work on the site), or an error. */
function siteView(): WebContents {
  const wc = siteContents()
  if (!wc) throw new Error('The preview is not showing yet.')
  showSiteTab()
  return wc
}
