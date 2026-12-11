import { DOWNLOADS, DOWNLOAD_LINUX_DEB, DOWNLOAD_MAC_INTEL, type Os } from './os'

/** Which installer: the default for each system, or the Intel Mac / Debian alternatives. */
export type InstallFile = 'default' | 'intel' | 'deb'

/** The install page for a system; `start` also starts the download when it opens. */
export function installHref(os: Os, file: InstallFile = 'default', start = true): string {
  const q = new URLSearchParams({ os })
  if (file !== 'default') q.set('file', file)
  if (start) q.set('download', '1')
  return `/install?${q}`
}

/** The installer's address for a system and file. */
export function fileUrl(os: Os, file: InstallFile = 'default'): string {
  if (os === 'mac' && file === 'intel') return DOWNLOAD_MAC_INTEL
  if (os === 'linux' && file === 'deb') return DOWNLOAD_LINUX_DEB
  return DOWNLOADS[os]
}
