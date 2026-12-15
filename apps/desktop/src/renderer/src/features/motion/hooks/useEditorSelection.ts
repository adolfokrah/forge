import { useEffect, useRef, useState } from 'react'
import { readEditorMessage, type EditorSelection } from '../lib/editor-messages'

/**
 * What's selected in the editor's frame (one layer or several) and a picture of each, heard
 * from the frame itself only. Cleared when another video opens.
 */
export function useEditorSelection(url: string | null): {
  frameRef: React.RefObject<HTMLIFrameElement | null>
  /** Counts selections, so each one is handled once. */
  key: number
  selections: EditorSelection[]
  /** Pictures in the same order (null where there's none yet); null until they arrive. */
  images: (Uint8Array | null)[] | null
} {
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const [picked, setPicked] = useState<{ key: number; selections: EditorSelection[] }>({
    key: 0,
    selections: []
  })
  const [images, setImages] = useState<{ key: number; images: (Uint8Array | null)[] } | null>(null)

  useEffect(() => {
    const onMessage = (e: MessageEvent): void => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return
      const m = readEditorMessage(e.data)
      if (!m) return
      if (m.type === 'selection') {
        setPicked({ key: m.key, selections: m.selections })
        setImages(null)
      } else
        setImages({
          key: m.key,
          images: m.images.map((i) => (i ? new Uint8Array(i) : null))
        })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Another video (or theme) means another editor: nothing is selected in it yet.
  useEffect(() => {
    const t = setTimeout(() => setPicked({ key: 0, selections: [] }), 0)
    return () => clearTimeout(t)
  }, [url])

  return {
    frameRef,
    key: picked.key,
    selections: picked.selections,
    images: images && images.key === picked.key ? images.images : null
  }
}
