import { useDrafts } from '../drafts-store'

/** The .fig file waiting for its screens to be picked in this message box, if any. */
export function useFigmaPath(scope: string): { path: string | null } {
  const path = useDrafts((s) => s.figma[scope] ?? null)
  return { path }
}
