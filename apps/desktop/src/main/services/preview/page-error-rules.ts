// What the preview says when the site loads but shows an error. Pure; page-error.ts
// watches the page.

/** A plain message for a page showing an error, or null when the page is fine. */
export function pageErrorMessage(status: number, overlay: string | null): string | null {
  if (overlay) return `The page shows an error: ${overlay.trim().split('\n')[0]}`
  if (status >= 500) return `The page shows an error (the site's server answered ${status}).`
  return null
}
