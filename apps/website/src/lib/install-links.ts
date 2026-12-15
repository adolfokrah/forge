import { DOWNLOADS, DOWNLOAD_LINUX_DEB, DOWNLOAD_MAC_INTEL, STORE_WINDOWS, type Os } from './os'

/**
 * Which installer: the default for each system, the Intel Mac / Debian alternatives, or
 * the Microsoft Store listing on Windows.
 */
export type InstallFile = 'default' | 'intel' | 'deb' | 'store'

/** Windows goes to the Microsoft Store once the listing is live: nothing to download. */
export const windowsStore = (os: Os, file: InstallFile): boolean =>
  os === 'windows' && (file === 'store' || (file === 'default' && !!STORE_WINDOWS))

/**
 * The install page for a system; `start` also starts the download when it opens. On
 * Windows, the Microsoft Store listing when there is one.
 */
export function installHref(os: Os, file: InstallFile = 'default', start = true): string {
  if (windowsStore(os, file)) return STORE_WINDOWS
  const q = new URLSearchParams({ os })
  if (file !== 'default') q.set('file', file)
  if (start) q.set('download', '1')
  return `/install?${q}`
}

/** The installer's address for a system and file. */
export function fileUrl(os: Os, file: InstallFile = 'default'): string {
  if (os === 'windows' && file === 'store') return STORE_WINDOWS
  if (os === 'mac' && file === 'intel') return DOWNLOAD_MAC_INTEL
  if (os === 'linux' && file === 'deb') return DOWNLOAD_LINUX_DEB
  return DOWNLOADS[os]
}
