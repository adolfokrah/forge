import type { Os } from './os'

/**
 * The visitor's desktop system, or null on phones, tablets and unknown systems
 * (Forge is a desktop app, so there is nothing to offer them directly). Browser only.
 */
export function detectOs(): Os | null {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } }
  if (nav.userAgentData?.mobile) return null
  const ua =
    `${nav.userAgentData?.platform ?? ''} ${navigator.platform} ${navigator.userAgent}`.toLowerCase()
  if (/android|iphone|ipad|ipod/.test(ua)) return null
  // iPads report as Mac; a touch screen gives them away.
  if (/mac/.test(ua)) return navigator.maxTouchPoints > 1 ? null : 'mac'
  if (/win/.test(ua)) return 'windows'
  if (/linux|x11|cros/.test(ua)) return 'linux'
  return null
}
