import { useRef, useState } from 'react'
import type { PreviewDevice } from '../types'

/** The preview's width (desktop or phone), its reload counter and its iframe. */
export function usePreviewPane(): {
  device: PreviewDevice
  setDevice: React.Dispatch<React.SetStateAction<PreviewDevice>>
  reloadKey: number
  setReloadKey: React.Dispatch<React.SetStateAction<number>>
  frame: React.RefObject<HTMLIFrameElement | null>
} {
  const [device, setDevice] = useState<PreviewDevice>('desktop')
  const [reloadKey, setReloadKey] = useState(0)
  const frame = useRef<HTMLIFrameElement>(null)
  return { device, setDevice, reloadKey, setReloadKey, frame }
}
