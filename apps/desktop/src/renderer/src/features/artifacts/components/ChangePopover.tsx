import { useEffect, useRef } from 'react'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import type { Picked } from '../types'
import { useChangePopover } from '../hooks/useChangePopover'

/* ---------- asking for a change to one element ---------- */

/** Asks for a change to one picked element, in the person's words. */
export function ChangePopover({
  picked,
  left,
  top,
  onCancel,
  onSend
}: {
  picked: Picked
  left: number
  top: number
  onCancel: () => void
  onSend: (text: string) => void
}): React.JSX.Element {
  const { text, setText } = useChangePopover()
  // Clicking anywhere outside the popover (the board, another frame, a panel) cancels it,
  // instead of leaving it open until Cancel/Send is clicked.
  const ref = useRef<HTMLDivElement>(null)
  const cancel = useRef(onCancel)
  useEffect(() => {
    cancel.current = onCancel
  }, [onCancel])
  useEffect(() => {
    const close = (e: PointerEvent): void => {
      if (!ref.current?.contains(e.target as Node)) cancel.current()
    }
    document.addEventListener('pointerdown', close, true)
    return () => document.removeEventListener('pointerdown', close, true)
  }, [])
  const what = picked.text
    ? `“${picked.text.slice(0, 60)}${picked.text.length > 60 ? '…' : ''}”`
    : `this ${picked.tag}`
  return (
    <div
      ref={ref}
      className="art-pop art-change"
      style={{ left, top }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <small>Change {what}</small>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
            e.preventDefault()
            onSend(text)
          }
          if (e.key === 'Escape') onCancel()
        }}
        placeholder="e.g. make it bigger, rounder corners, say “Order now”"
      />
      <div className="art-row">
        <span className="hint">Press E to retype highlighted text yourself</span>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={!text.trim()} onClick={() => onSend(text)}>
          Send
        </Button>
      </div>
    </div>
  )
}
