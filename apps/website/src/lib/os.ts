import { useEffect, useState } from 'react'

export type Os = 'mac' | 'windows' | 'linux'

export const OS_LABEL: Record<Os, string> = { mac: 'Mac', windows: 'Windows', linux: 'Linux' }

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

// Desktop OS of the visitor, or null on phones, tablets and unknown systems
// (Forge is a desktop app, so there is nothing to offer them directly).
export function detectOs(): Os | null {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } }
  if (nav.userAgentData?.mobile) return null
  const ua = `${nav.userAgentData?.platform ?? ''} ${navigator.platform} ${navigator.userAgent}`.toLowerCase()
  if (/android|iphone|ipad|ipod/.test(ua)) return null
  // iPads report as Mac; a touch screen gives them away.
  if (/mac/.test(ua)) return navigator.maxTouchPoints > 1 ? null : 'mac'
  if (/win/.test(ua)) return 'windows'
  if (/linux|x11|cros/.test(ua)) return 'linux'
  return null
}

// Server render has no OS; the button settles on the right one after load.
export function useOs() {
  const [os, setOs] = useState<Os | null>(null)
  useEffect(() => setOs(detectOs()), [])
  return os
}
