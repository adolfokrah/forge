import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { Project } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'
import { useProjects } from '@renderer/stores/projects'

// The projects list. Which project is open, its setup steps, preview status and logs are
// live state in stores/projects.ts.

export const projectsKey = ['projects'] as const

export function useProjectList(): { projects: Project[]; loaded: boolean } {
  const q = useQuery({ queryKey: projectsKey, queryFn: () => unwrap(window.forge.projects.list()) })
  return { projects: q.data ?? NO_PROJECTS, loaded: q.isFetched }
}

const NO_PROJECTS: Project[] = []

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
export function useCreateProject(): UseMutationResult<Project, Error, string> {
  return useMutation({
    mutationFn: (prompt: string) => unwrap(window.forge.projects.create(prompt)),
    onSuccess: (p) => {
      rememberProject(p)
      useProjects.getState().started(p.id)
    }
  })
}

/** Picks a folder on this computer and opens it as a project (null when cancelled). */
export function useOpenFolder(): UseMutationResult<Project | null, Error, void> {
  return useMutation({
    mutationFn: () => unwrap(window.forge.projects.openFolder()),
    onSuccess: (p) => {
      if (!p) return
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
