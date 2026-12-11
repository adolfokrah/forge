import { useState } from 'react'
import type { StyleVar } from '../types'

/** One style variable's draft value, shown live and saved as it changes. */
export function useStyleRow(
  v: StyleVar,
  onChange: (value: string, wait?: number) => void,
  onLive: (value: string) => void
): {
  draft: string | null
  setDraft: (draft: string | null) => void
  other: boolean
  setOther: (other: boolean) => void
  value: string
  set: (x: string, wait?: number) => void
} {
  // What's being typed or picked; otherwise the saved value (which the AI may change too).
  const [draft, setDraft] = useState<string | null>(null)
  const [other, setOther] = useState(false)
  const value = draft ?? v.value
  const set = (x: string, wait = 300): void => {
    setDraft(x)
    onLive(x)
    onChange(x, wait)
  }
  return { draft, setDraft, other, setOther, value, set }
}
