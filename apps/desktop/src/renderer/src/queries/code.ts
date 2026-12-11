import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ChangeBase, FileChange, FileNode, ProjectChanges } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

const NO_CHANGES: ProjectChanges = { base: null, files: [] }

/** A file's text, or why it couldn't be read. */
export interface FileRead {
  value: string
  error: string | null
}

/** The project's files as a tree. */
export function useFileTreeQuery(projectId: string): UseQueryResult<FileNode[]> {
  return useQuery({
    queryKey: ['code', projectId, 'tree'],
    queryFn: () => unwrap(window.forge.files.tree(projectId))
  })
}

/** The contents of the open files, refreshed when files change on disk (lib/query-events.ts). */
export function useFileReads(projectId: string, openPaths: string[]): UseQueryResult<FileRead>[] {
  return useQueries({
    queries: openPaths.map((path) => ({
      queryKey: ['code', projectId, 'file', path],
      queryFn: async (): Promise<FileRead> => {
        const res = await window.forge.files.read(projectId, path)
        return res.success
          ? { value: res.data, error: null }
          : { value: '', error: res.error.message }
      }
    }))
  })
}

/** What changed since the version before the AI's latest reply, or the last saved version. */
export function useProjectChanges(
  projectId: string,
  base: ChangeBase
): UseQueryResult<ProjectChanges> {
  return useQuery({
    queryKey: ['code', projectId, 'changes', base],
    queryFn: async (): Promise<ProjectChanges> => {
      const r = await window.forge.changes.list(projectId, base)
      return r.success ? r.data : NO_CHANGES
    }
  })
}

/** The open file as it was in the base version (only for changed files; new files have
 * no base, they're all added). */
export function useBaseFile(
  projectId: string,
  changes: ProjectChanges,
  current: { path: string } | null,
  status: FileChange['status'] | undefined
): UseQueryResult<string | null> {
  return useQuery({
    queryKey: ['code', projectId, 'base', changes.base, current?.path],
    queryFn: async (): Promise<string | null> => {
      const r = await window.forge.changes.baseFile(projectId, changes.base!, current!.path)
      return r.success ? r.data : null
    },
    enabled: !!current && !!changes.base && !!status && status !== 'added'
  })
}
