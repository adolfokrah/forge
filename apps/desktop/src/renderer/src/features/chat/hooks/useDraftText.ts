import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'

/** The chat box's text, which other places can fill in (see below). */
export function useDraftText(): {
  text: string
  setText: React.Dispatch<React.SetStateAction<string>>
} {
  const [text, setText] = useState('')
  // "Try asking" in Connectors puts its example here.
  const draft = useUi((s) => s.draft)
  const seenDraft = useRef(draft.n)
  useEffect(() => {
    if (draft.n === seenDraft.current) return
    seenDraft.current = draft.n
    const t = setTimeout(() => setText(draft.text), 0)
    return () => clearTimeout(t)
  }, [draft])
  return { text, setText }
}
