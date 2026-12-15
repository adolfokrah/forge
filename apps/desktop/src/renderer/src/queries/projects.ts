import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { Project, ProjectKind } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'
import { useProjects } from '@renderer/stores/projects'
import { setUpProject } from '@renderer/features/github/setUpProject'
import { useCurrentModel } from './models'

// The projects list. Which project is open, its setup steps, preview status and logs are
// live state in stores/projects.ts.

export const projectsKey = ['projects'] as const

/** Every project Forge knows, newest first. */
export function useProjectList(): { projects: Project[]; loaded: boolean } {
  const q = useQuery({ queryKey: projectsKey, queryFn: () => unwrap(window.forge.projects.list()) })
  return { projects: q.data ?? NO_PROJECTS, loaded: q.isFetched }
}

const NO_PROJECTS: Project[] = []

/** One project from the list, by id. */
export function useProject(id: string | null | undefined): Project | undefined {
  const { projects } = useProjectList()
  return id ? projects.find((p) => p.id === id) : undefined
}

/** The project that's open now, if any. */
export function useCurrentProject(): Project | undefined {
  return useProject(useProjects((s) => s.currentId))
}

/** Puts a new or opened project at the top of the cached list. */
export function rememberProject(p: Project): void {
  queryClient.setQueryData<Project[]>(projectsKey, (list) => [
    p,
    ...(list ?? []).filter((x) => x.id !== p.id)
  ])
}

/** Makes a project from a description and opens it. */
export function useCreateProject(): UseMutationResult<
  Project,
  Error,
  { prompt: string; kind: ProjectKind }
> {
  return useMutation({
    mutationFn: ({ prompt, kind }) => unwrap(window.forge.projects.create(prompt, kind)),
    onSuccess: (p) => {
      rememberProject(p)
      // A video project has no site to set up, so no setup steps in the chat.
      if (p.kind === 'motion') useProjects.setState({ currentId: p.id })
      else useProjects.getState().started(p.id)
    }
  })
}

/**
 * Picks a folder on this computer and opens it as a project (null when cancelled). A
 * folder Forge can't start yet (plain HTML, PHP…) goes to the AI to get running, like a
 * project from GitHub.
 */
export function useOpenFolder(): UseMutationResult<Project | null, Error, void> {
  const model = useCurrentModel()
  return useMutation({
    mutationFn: () => unwrap(window.forge.projects.openFolder()),
    onSuccess: (p) => {
      if (!p) return
      rememberProject(p)
      useProjects.setState({ currentId: p.id })
      if (p.needsSetup && model) void setUpProject(p.id, model.id)
    }
  })
}

/** Asks for a folder without opening it; null when the person cancels. */
export function usePickFolder(): UseMutationResult<
  { path: string; name: string } | null,
  Error,
  void
> {
  return useMutation({ mutationFn: () => unwrap(window.forge.projects.pickFolder()) })
}

/** Adds an already-picked folder as a project; the folder may be empty. */
export function useAddFolderProject(): UseMutationResult<Project, Error, string> {
  return useMutation({
    mutationFn: (path: string) => unwrap(window.forge.projects.addFolder(path)),
    onSuccess: (p) => {
      rememberProject(p)
      useProjects.setState({ currentId: p.id })
    }
  })
}

/** Renames a project (the name in Forge; its folder stays where it is). */
export function useRenameProject(): UseMutationResult<
  unknown,
  Error,
  { id: string; name: string }
> {
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      unwrap(window.forge.projects.rename(id, name)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsKey })
  })
}

/** A project's favicon as a data: URL, or null when its folder has none. */
export function useProjectFavicon(projectId: string): string | null {
  return (
    useQuery({
      queryKey: ['projects', projectId, 'favicon'],
      queryFn: () => unwrap(window.forge.projects.favicon(projectId)),
      // A new icon shows within a minute, or straight away after the project reopens.
      staleTime: 60_000
    }).data ?? null
  )
}

/** Whether a project's folder can go to the Trash (Forge made it). Asked only while `enabled`. */
export function useCanTrash(projectId: string, enabled: boolean): boolean {
  return (
    useQuery({
      queryKey: ['projects', projectId, 'can-trash'],
      queryFn: () => unwrap(window.forge.projects.canTrash(projectId)),
      enabled
    }).data ?? false
  )
}

/**
 * Removes a project from Forge, or moves its folder to the Trash. The list refreshes when
 * main says projects changed (stores/projects.ts).
 */
export function useRemoveProject(
  projectId: string,
  kind: 'remove' | 'trash',
  onSuccess: () => void
): UseMutationResult<unknown, Error, void> {
  return useMutation({
    mutationFn: () =>
      unwrap(
        kind === 'trash'
          ? window.forge.projects.trash(projectId)
          : window.forge.projects.remove(projectId)
      ),
    onSuccess
  })
}

/** Shows a project's folder in Finder (or the computer's file manager). */
export function revealProject(projectId: string): void {
  void window.forge.projects.reveal(projectId)
}
