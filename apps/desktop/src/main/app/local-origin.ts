// Free of Electron, so rules that use it are tested on their own.

/** A page served by a dev server on this computer (the live preview and versions). */
export function isLocalOrigin(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
  } catch {
    return false
  }
}
