import type { Project } from '@shared/models'

/** How the Projects page orders its cards. */
export type ProjectSort = 'recent' | 'name'

/** The projects matching the search (name or folder), in the chosen order. */
export function listProjects(projects: Project[], query: string, sort: ProjectSort): Project[] {
  const q = query.trim().toLowerCase()
  const shown = q
    ? projects.filter((p) => `${p.name} ${p.path}`.toLowerCase().includes(q))
    : [...projects]
  return shown.sort((a, b) =>
    sort === 'name'
      ? a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      : b.updatedAt.localeCompare(a.updatedAt)
  )
}

/** A folder with the home folder shortened to ~. */
export function shortPath(path: string): string {
  return path.replace(/^\/Users\/[^/]+|^\/home\/[^/]+|^[A-Z]:\\Users\\[^\\]+/, '~')
}
