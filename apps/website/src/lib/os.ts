export type Os = 'mac' | 'windows' | 'linux'

export const OS_LABEL: Record<Os, string> = { mac: 'Mac', windows: 'Windows', linux: 'Linux' }

export const ALL_OS: Os[] = ['mac', 'windows', 'linux']

// Installers are served by Forge Cloud, which redirects to the latest file.
// Full list: https://forge-cloud.forge-live.workers.dev/download
const DL = 'https://forge-cloud.forge-live.workers.dev/download'
export const DOWNLOADS: Record<Os, string> = {
  mac: `${DL}/mac-arm64`,
  windows: `${DL}/windows-x64`,
  linux: `${DL}/linux-appimage`
}
/** Older Macs with an Intel chip. */
export const DOWNLOAD_MAC_INTEL = `${DL}/mac-x64`
/** Debian and Ubuntu package, besides the AppImage. */
export const DOWNLOAD_LINUX_DEB = `${DL}/linux-deb`
