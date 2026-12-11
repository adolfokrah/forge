import { useEffect, useState } from 'react'
import type { Os } from '../lib/os'

// Desktop OS of the visitor, or null on phones, tablets and unknown systems
// (Forge is a desktop app, so there is nothing to offer them directly).
function detectOs(): Os | null {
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

/** Server render has no OS; the button settles on the right one after load. */
export function useOs(): Os | null {
  const [os, setOs] = useState<Os | null>(null)
  useEffect(() => setOs(detectOs()), [])
  return os
}
