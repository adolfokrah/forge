import { useEffect } from 'react'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ExportQuality, MotionExport, MotionRuntimeStatus, MotionVideo } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

// Forge Motion's main-process calls: its video tools, the project's videos and the editor.

const statusKey = ['motion-status']
const videosKey = (projectId: string): string[] => ['motion-videos', projectId]

/** Whether the video tools are ready; follows setup progress as it happens. */
export function useMotionStatus(): MotionRuntimeStatus | null {
  useEffect(
    () => window.forge.motion.onRuntime((status) => queryClient.setQueryData(statusKey, status)),
    []
  )
  return (
    useQuery({ queryKey: statusKey, queryFn: () => unwrap(window.forge.motion.status()) }).data ??
    null
  )
}

/** Sets up the video tools (progress arrives through useMotionStatus). */
export async function installMotion(): Promise<void> {
  await unwrap(window.forge.motion.install())
}

/** The project's videos, refreshed when the AI makes or changes one. */
export function useMotionVideos(projectId: string, enabled: boolean): MotionVideo[] | null {
  useEffect(
    () =>
      window.forge.motion.onVideosChanged((e) => {
        if (e.projectId === projectId)
          void queryClient.invalidateQueries({ queryKey: videosKey(projectId) })
      }),
    [projectId]
  )
  return (
    useQuery({
      queryKey: videosKey(projectId),
      queryFn: () => unwrap(window.forge.motion.videos(projectId)),
      enabled
    }).data ?? null
  )
}

const refreshVideos = (projectId: string): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: videosKey(projectId) })

/** Starts a new video; returns its folder name. */
export async function createVideo(projectId: string, name: string): Promise<string> {
  const id = await unwrap(window.forge.motion.create(projectId, name))
  await refreshVideos(projectId)
  return id
}

export async function renameVideo(projectId: string, id: string, name: string): Promise<void> {
  await unwrap(window.forge.motion.rename(projectId, id, name))
  await refreshVideos(projectId)
}

/** Moves a video to the Trash. */
export async function deleteVideo(projectId: string, id: string): Promise<void> {
  await unwrap(window.forge.motion.remove(projectId, id))
  await refreshVideos(projectId)
}

/** Shows the video's folder (or one render) in Finder or Explorer. */
export function revealVideo(projectId: string, id: string, file?: string): void {
  void window.forge.motion.reveal(projectId, id, file)
}

/** The editor's address for a video, starting the editor the first time. */
export function useMotionEditorUrl(
  projectId: string,
  videoId: string | null,
  theme: 'light' | 'dark',
  enabled: boolean
): UseQueryResult<string> {
  return useQuery({
    queryKey: ['motion-editor', projectId, videoId, theme],
    queryFn: () => unwrap(window.forge.motion.openEditor(projectId, videoId ?? '', theme)),
    enabled: enabled && !!videoId,
    staleTime: Infinity,
    gcTime: 0,
    retry: false
  })
}

/** Renders a video to MP4 (progress arrives through useMotionExportProgress). */
export async function exportVideo(
  projectId: string,
  id: string,
  quality: ExportQuality
): Promise<string> {
  return unwrap(window.forge.motion.exportVideo(projectId, id, quality))
}

/** Calls back with the project's export progress. */
export function useMotionExportProgress(
  projectId: string,
  onProgress: (state: MotionExport) => void
): void {
  useEffect(
    () =>
      window.forge.motion.onExport((e) => {
        if (e.projectId === projectId) onProgress(e.export)
      }),
    [projectId, onProgress]
  )
}

/** A still of a video for its chat card (made once per change of the video). */
export function useVideoPoster(
  projectId: string,
  id: string,
  enabled: boolean
): { data: string | null | undefined; isFetching: boolean } {
  const q = useQuery({
    queryKey: ['motion-poster', projectId, id],
    queryFn: () => unwrap(window.forge.motion.poster(projectId, id)),
    enabled,
    staleTime: 60_000,
    retry: false
  })
  return { data: q.data, isFetching: q.isFetching }
}
