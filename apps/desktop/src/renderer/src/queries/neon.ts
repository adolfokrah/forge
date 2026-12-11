import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  type UseInfiniteQueryResult,
  type InfiniteData,
  type UseQueryResult
} from '@tanstack/react-query'
import type { AuthStatus, AuthUser, StorageFile, StorageList, StorageStatus } from '@shared/models'
import type { IpcResult } from '@shared/ipc-types'
import { unwrap } from '@renderer/lib/query'

// Cached per project and bucket, so coming back shows the last listing at once while it
// refreshes. The AI may add or remove files: it refreshes after each reply (useNeonRefresh).

/** Whether the site's Neon storage is ready, and its buckets. */
export function useStorageStatus(projectId: string): UseQueryResult<StorageStatus> {
  const statusKey = ['neon', 'storage', projectId, 'status']
  return useQuery({
    queryKey: statusKey,
    queryFn: () => unwrap(window.forge.storage.status(projectId))
  })
}

/** A bucket's files matching the search, page by page. */
export function useStorageFiles(
  projectId: string,
  bucket: string | null,
  query: string
): UseInfiniteQueryResult<InfiniteData<StorageList>> {
  const filesKey = ['neon', 'storage', projectId, 'files', bucket]
  return useInfiniteQuery({
    queryKey: [...filesKey, query],
    queryFn: ({ pageParam }) =>
      unwrap(window.forge.storage.list(projectId, bucket!, { cursor: pageParam, search: query })),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.cursor ?? undefined,
    enabled: !!bucket,
    placeholderData: keepPreviousData
  })
}

/** An image's thumbnail, cached per file version. */
export function useStorageThumbnail(
  projectId: string,
  bucket: string,
  file: StorageFile
): UseQueryResult<string | null> {
  return useQuery({
    queryKey: ['neon', 'storage', projectId, 'thumb', bucket, file.key, file.modified],
    queryFn: () => unwrap(window.forge.storage.thumbnail(projectId, bucket, file.key)),
    enabled: file.image,
    staleTime: Infinity,
    retry: false
  })
}

/** Switches on file storage in the site's Neon project. */
export function setUpStorage(projectId: string): Promise<StorageStatus> {
  return unwrap(window.forge.storage.setUp(projectId))
}

/** Uploads one file to a bucket. */
export function uploadStorageFile(
  projectId: string,
  bucket: string,
  file: { name: string; type: string; data: Uint8Array }
): Promise<unknown> {
  return unwrap(window.forge.storage.upload(projectId, bucket, file))
}

/** Deletes one file from a bucket. */
export function removeStorageFile(
  projectId: string,
  bucket: string,
  key: string
): Promise<unknown> {
  return unwrap(window.forge.storage.remove(projectId, bucket, key))
}

/** Saves one file from a bucket to the person's computer. */
export function downloadStorageFile(
  projectId: string,
  bucket: string,
  key: string
): Promise<IpcResult<boolean>> {
  return window.forge.storage.download(projectId, bucket, key)
}

/** Agrees to use the Neon project the site's database now points at. */
export function switchToCurrentNeonProject(projectId: string): Promise<StorageStatus> {
  return unwrap(window.forge.storage.useCurrentProject(projectId))
}

/** Whether sign-in (Neon Auth) is set up for the site. */
export function useAuthStatus(projectId: string): UseQueryResult<AuthStatus> {
  const base = ['neon', 'accounts', projectId]
  return useQuery({
    queryKey: [...base, 'status'],
    queryFn: () => unwrap(window.forge.accounts.status(projectId))
  })
}

/** People who signed up, matching the search; asked once sign-in is ready. */
export function useAuthUsers(
  projectId: string,
  query: string,
  status: AuthStatus | undefined
): UseQueryResult<AuthUser[]> {
  const base = ['neon', 'accounts', projectId]
  return useQuery({
    queryKey: [...base, 'users', query],
    queryFn: () => unwrap(window.forge.accounts.list(projectId, query)),
    enabled: status?.state === 'ready',
    placeholderData: keepPreviousData
  })
}

/** Switches on Neon's sign-in for the site. */
export function setUpAccounts(projectId: string): Promise<AuthStatus> {
  return unwrap(window.forge.accounts.setUp(projectId))
}

/** Removes one person's account. */
export function removeAccount(projectId: string, id: string): Promise<unknown> {
  return unwrap(window.forge.accounts.remove(projectId, id))
}
