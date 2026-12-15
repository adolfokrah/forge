import { useState } from 'react'
import type { AgentQuestion } from '@shared/models'
import { OTHER } from '../lib/constants'

/** One question's picks: the chips picked, and "Something else…" with the person's own words. */
export function useQuestionBlock({
  q,
  value,
  onChange
}: {
  q: AgentQuestion
  value: string[]
  onChange: (v: string[]) => void
}): {
  selected: string[]
  otherOpen: boolean
  other: string
  pick: (next: string[]) => void
  typeOther: (text: string) => void
} {
  const [other, setOther] = useState('')
  // A question with no options is answered in words only.
  const [otherOpen, setOtherOpen] = useState(q.options.length === 0)
  const isOption = (v: string): boolean => q.options.some((o) => o.label === v)
  const options = value.filter(isOption)
  const selected = [...options, ...(otherOpen && q.options.length ? [OTHER] : [])]
  const typed = (open: boolean, text: string): string[] =>
    open && text.trim() ? [text.trim()] : []

  // A single-answer question keeps only the newest pick; "Something else…" is one of them.
  const pick = (next: string[]): void => {
    const added = next.find((v) => !selected.includes(v))
    const keep = q.multi ? next : added ? [added] : next
    const open = keep.includes(OTHER)
    setOtherOpen(open)
    onChange([...keep.filter(isOption), ...typed(open, other)])
  }
  const typeOther = (text: string): void => {
    setOther(text)
    onChange([...(q.multi ? options : []), ...typed(true, text)])
  }
  return { selected, otherOpen, other, pick, typeOther }
}
