// Free of Electron, so main's rules and the renderer's toolbar share it.

/**
 * A page served by a dev server on this computer (the live preview, versions, or localhost
 * typed into a browser tab: Select and Annotate work there too).
 */
export function isLocalOrigin(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
  } catch {
    return false
  }
}
