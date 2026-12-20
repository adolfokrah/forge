import { resolve } from 'path'
import { fileURLToPath } from 'url'

// Which file:// page is Forge's own (the packaged app's index.html), so no other local
// file a frame or a link might open gets the app page's permissions or main-process calls.
// Pure: no Electron. Exported for tests.

/** True when `url` is the file `appFile` (any #route or ?query on it is fine). */
export function isAppFile(url: string, appFile: string, platform = process.platform): boolean {
  let path: string
  try {
    const u = new URL(url)
    if (u.protocol !== 'file:' || (u.host && u.host !== 'localhost')) return false
    path = fileURLToPath(u)
  } catch {
    return false
  }
  // Windows paths ignore case (C: and c:).
  const same = (p: string): string => (platform === 'win32' ? resolve(p).toLowerCase() : resolve(p))
  return same(path) === same(appFile)
}
