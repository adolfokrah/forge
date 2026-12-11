import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { FigmaScreen } from '@shared/models'
import type { IpcResult } from '@shared/ipc-types'
import { unwrap } from '@renderer/lib/query'

// Figma files attached to a message: choosing one, its screens and their pictures.

/** The path on disk of a dropped or picked file. */
export function figmaPathFor(f: File): string {
  return window.forge.figma.pathFor(f)
}

/** Asks for a .fig file (the result's data is null when cancelled). */
export function chooseFigma(): Promise<IpcResult<string | null>> {
  return window.forge.figma.choose()
}

/** One screen's picture. */
export function figmaThumbnail(path: string, id: string): Promise<IpcResult<string>> {
  return window.forge.figma.thumbnail(path, id)
}

/** A .fig file's name and screens, read once while the picker is open. */
export function useFigmaScreens(
  path: string
): UseQueryResult<{ name: string; screens: FigmaScreen[] }, Error> {
  return useQuery({
    queryKey: ['figma', path, 'screens'],
    queryFn: () => unwrap(window.forge.figma.screens(path)),
    staleTime: Infinity
  })
}
