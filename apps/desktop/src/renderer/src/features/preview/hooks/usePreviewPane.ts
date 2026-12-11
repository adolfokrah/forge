import { useRef, useState } from 'react'
import type { PreviewDevice } from '../types'

/** The preview's width (desktop or phone), its reload counter and its placeholder (where the browser view goes). */
export function usePreviewPane(): {
  device: PreviewDevice
  setDevice: React.Dispatch<React.SetStateAction<PreviewDevice>>
  reloadKey: number
  setReloadKey: React.Dispatch<React.SetStateAction<number>>
  slot: React.RefObject<HTMLDivElement | null>
} {
  const [device, setDevice] = useState<PreviewDevice>('desktop')
  const [reloadKey, setReloadKey] = useState(0)
  const slot = useRef<HTMLDivElement>(null)
  return { device, setDevice, reloadKey, setReloadKey, slot }
}
