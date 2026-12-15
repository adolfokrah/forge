import { useEffect, useRef } from 'react'
import { setMotionPicks } from '@renderer/features/attachments/useAttachments'
import { useChatTarget } from '@renderer/features/chat/composerOptions'
import { useUi } from '@renderer/stores/ui'
import type { EditorSelection } from '../lib/editor-messages'
import { pickedFromSelection } from '../lib/pick'
import { PICTURE_WAIT_MS } from '../lib/constants'

/**
 * Selecting layers or scenes in the editor (one, or several with Shift-click or a drag box)
 * puts each in the chat box as a chip, with its picture once the editor has made it, like
 * picking in Artifacts; the person says what to change and the AI does it. Clearing the
 * selection takes the chips away.
 */
export function useSelectionToChat({
  projectId,
  video,
  key,
  selections,
  images
}: {
  projectId: string
  video: string | null
  key: number
  selections: EditorSelection[]
  images: (Uint8Array | null)[] | null
}): void {
  const setTarget = useChatTarget((s) => s.setTarget)
  const { chatHidden, toggleChat } = useUi()
  const handled = useRef(0)
  const hadChips = useRef(false)

  useEffect(() => {
    if (!key || handled.current === key) return
    if (!selections.length || !video) {
      handled.current = key
      if (hadChips.current) void setMotionPicks(projectId, [])
      hadChips.current = false
      return
    }
    const add = (): void => {
      if (handled.current === key) return
      handled.current = key
      hadChips.current = true
      setTarget(projectId, 'motion')
      if (chatHidden) toggleChat()
      void setMotionPicks(
        projectId,
        selections.map((s, i) => pickedFromSelection(s, video, images?.[i] ?? null))
      )
    }
    // The pictures usually follow within a moment; don't hold the chips back for long.
    if (images) return add()
    const t = setTimeout(add, PICTURE_WAIT_MS)
    return () => clearTimeout(t)
  }, [key, selections, images, video, projectId]) // eslint-disable-line react-hooks/exhaustive-deps
}
