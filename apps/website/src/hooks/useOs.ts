import { useEffect, useState } from 'react'
import { detectOs } from '../lib/detect-os'
import type { Os } from '../lib/os'

/** The static page has no OS; the button settles on the right one after load. */
export function useOs(): Os | null {
  const [os, setOs] = useState<Os | null>(null)
  useEffect(() => setOs(detectOs()), [])
  return os
}
