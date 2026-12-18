import {
  useMutation,
  useQuery,
  type UseMutationResult,
  type UseQueryResult
} from '@tanstack/react-query'
import { queryClient, unwrap } from '@renderer/lib/query'
import type { FrameRect, PreviewViewState } from '@shared/ipc-types'
import type { RunApproval } from '@shared/models'
type Preview = Window['forge']['preview']

/** What the preview shows before the site reports any page. */
export const FIRST_PAGE = { path: '/', pages: ['/'] }

/** Starts the project's preview by hand (when "Start the preview automatically" is off). */
export function useStartPreview(projectId: string): UseMutationResult<unknown, Error, void> {
  return useMutation({
    mutationFn: () => unwrap(window.forge.preview.start(projectId))
  })
}

/** Opens the running preview in the person's browser. */
export function openPreviewInBrowser(projectId: string): void {
  void window.forge.preview.openInBrowser(projectId)
}

/** Closes a server that was already running and lets Forge run the preview. */
export function takeOverPreview(projectId: string): void {
  void window.forge.preview.takeOver(projectId)
}

/** Listens for the preview starting, running or failing; returns the unsubscribe. */
export function onPreviewStatus(cb: Parameters<Preview['onStatus']>[0]): () => void {
  return window.forge.preview.onStatus(cb)
}

/** A saved screenshot of a page in the preview (`key` names the saved picture). */
export function previewShot(
  projectId: string,
  path: string,
  key: string
): ReturnType<Preview['shot']> {
  return window.forge.preview.shot(projectId, path, key)
}

/** Opens a page in the preview. */
export function openPreviewPage(projectId: string, path: string): void {
  void window.forge.preview.go(projectId, path)
}

/** Tells main where the preview's browser view goes, whether it shows, and which site. */
export function setPreviewView(state: PreviewViewState): void {
  void window.forge.preview.view(state)
}

/** Shows or hides Select's bar floating over the preview, with its count. */
export function setPickBar(state: {
  visible: boolean
  text: string
  count: number
  dark: boolean
}): void {
  void window.forge.preview.pickBar(state)
}

/** Listens for a press on Select's floating bar; returns the unsubscribe. */
export function onPickBarAction(cb: Parameters<Preview['onPickBarAction']>[0]): () => void {
  return window.forge.preview.onPickBarAction(cb)
}

/** Switches, closes, or goes back/forward/reloads in a preview tab. */
export function previewTab(
  action: 'new' | 'switch' | 'close' | 'back' | 'forward' | 'reload' | 'site',
  id: number
): void {
  void window.forge.preview.tab(action, id)
}

/** Opens one of Forge's own local pages in a tab, shown or behind the one showing. */
export function previewTabOpen(url: string, behind: boolean): Promise<unknown> {
  return window.forge.preview.tabOpen(url, behind)
}

/** The preview's tabs and which one shows, for a renderer that has just mounted. */
export function currentPreviewTabs(): ReturnType<Preview['tabs']> {
  return window.forge.preview.tabs()
}

/** Goes to what was typed in a tab's address field; the error's words, or null. */
export async function previewTabGo(id: number, typed: string): Promise<string | null> {
  const res = await window.forge.preview.tabGo(id, typed)
  return res.success ? null : res.error.message
}

/** Listens for the preview's tabs changing; returns the unsubscribe. */
export function onPreviewTabs(cb: Parameters<Preview['onTabs']>[0]): () => void {
  return window.forge.preview.onTabs(cb)
}

/** A still picture of the preview (PNG data URL), or null. */
export async function previewSnapshot(): Promise<string | null> {
  const res = await window.forge.preview.snapshot()
  return res.success ? res.data : null
}

/** Listens for the preview leaving the site (a checkout) or coming back; returns the unsubscribe. */
export function onPreviewOutside(cb: Parameters<Preview['onOutside']>[0]): () => void {
  return window.forge.preview.onOutside(cb)
}

/** Listens for the AI driving the preview; returns the unsubscribe. */
export function onPreviewControl(cb: Parameters<Preview['onControl']>[0]): () => void {
  return window.forge.preview.onControl(cb)
}

/**
 * The page open in the preview and the pages seen so far. Follows the site as people
 * click around it: asked every 1.5 s while `active`. Pages seen are kept and added to.
 */
export function usePreviewPageQuery(
  projectId: string,
  active: boolean
): { path: string; pages: string[] } | undefined {
  const key = ['preview', projectId, 'page']
  return useQuery({
    queryKey: key,
    queryFn: async (): Promise<{ path: string; pages: string[] }> => {
      const before = queryClient.getQueryData<{ path: string; pages: string[] }>(key)
      const res = await window.forge.preview.page(projectId)
      if (!res.success || !res.data) return before ?? FIRST_PAGE
      return {
        path: res.data.path || '/',
        pages: [...new Set([...(before?.pages ?? ['/']), ...res.data.pages])].sort()
      }
    },
    enabled: active,
    refetchInterval: 1500,
    refetchOnWindowFocus: false
  }).data
}

/** Goes to a page in the preview, showing it as open right away. */
export function goToPreviewPage(projectId: string, target: string, pages: string[]): void {
  queryClient.setQueryData(['preview', projectId, 'page'], { path: target, pages })
  void window.forge.preview.go(projectId, target)
}

/** How many parts are selected so far: asked four times a second while picking. */
export function usePickCount(projectId: string, picking: boolean): number {
  return (
    useQuery({
      queryKey: ['preview', projectId, 'pick-count'],
      queryFn: () => unwrap(window.forge.preview.pickCount(projectId)),
      enabled: picking,
      refetchInterval: 250,
      refetchOnWindowFocus: false
    }).data ?? 0
  )
}

/** Starts the count at nothing before a new Select. */
export function resetPickCount(projectId: string): void {
  queryClient.setQueryData(['preview', projectId, 'pick-count'], 0)
}

/** Lets the person click parts of the site; resolves with what they picked. */
export function pickInPreview(
  projectId: string,
  frame: FrameRect,
  multi: boolean
): ReturnType<Preview['pick']> {
  return window.forge.preview.pick(projectId, frame, multi)
}

/** Ends Select and attaches what's picked. */
export function finishPick(projectId: string): ReturnType<Preview['finishPick']> {
  return window.forge.preview.finishPick(projectId)
}

/** Ends Select without attaching anything. */
export function cancelPick(projectId: string): ReturnType<Preview['cancelPick']> {
  return window.forge.preview.cancelPick(projectId)
}

/** Unselects everything picked so far. */
export function clearPick(projectId: string): ReturnType<Preview['clearPick']> {
  return window.forge.preview.clearPick(projectId)
}

/** A screenshot of the preview inside `frame`. */
export function capturePreview(
  projectId: string,
  frame: FrameRect
): ReturnType<Preview['capture']> {
  return window.forge.preview.capture(projectId, frame)
}

/** What the preview would run that the person hasn't allowed yet, read fresh each time. */
export function useRunApprovalQuery(projectId: string): UseQueryResult<RunApproval | null> {
  return useQuery({
    queryKey: ['projects', projectId, 'run-approval'],
    queryFn: () => unwrap(window.forge.projects.runApproval(projectId)),
    staleTime: 0,
    gcTime: 0
  })
}

/** Tries starting the preview again, then reads the approval again. */
export function useRetryPreview(projectId: string): UseMutationResult<unknown, Error, void> {
  return useMutation({
    mutationFn: () => unwrap(window.forge.preview.start(projectId)),
    onSettled: () =>
      void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'run-approval'] })
  })
}

/** Allows exactly what was shown; refused (the files changed) reads what's there now. */
export function useApproveRun(projectId: string): UseMutationResult<unknown, Error, string> {
  return useMutation({
    mutationFn: (fingerprint: string) =>
      unwrap(window.forge.projects.approveRun(projectId, fingerprint)),
    // Refused (the files changed since the card showed): show what's there now.
    onError: () =>
      void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'run-approval'] })
  })
}

/** Listens for the site showing an error (or being fine again); returns the unsubscribe. */
export function onPreviewPageError(cb: Parameters<Preview['onPageError']>[0]): () => void {
  return window.forge.preview.onPageError(cb)
}

/** A desktop app's own window: brought to the front, or the app restarted. */
export function appWindowAction(projectId: string, action: 'show' | 'restart'): void {
  void window.forge.preview.appWindow(projectId, action)
}
