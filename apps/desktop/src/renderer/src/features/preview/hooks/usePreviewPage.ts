import { FIRST_PAGE, usePreviewPageQuery } from '@renderer/queries/preview'

/** Which page of the site the preview shows, and the pages seen so far. */
export function usePreviewPage(
  projectId: string,
  active: boolean
): { path: string; pages: string[] } {
  // Follows the site as people click around it: asked every 1.5 s while the preview shows.
  // Pages seen are kept and added to, so the list grows as people visit more.
  const page = usePreviewPageQuery(projectId, active)
  const path = page?.path ?? '/'
  const pages = page?.pages ?? FIRST_PAGE.pages
  return { path, pages }
}
