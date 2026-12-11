import { useState } from 'react'
import type { AgentQuestion } from '@shared/models'

/** One question's picks: toggling options, and the person's own typed answer. */
export function useQuestionBlock({
  q,
  value,
  onChange
}: {
  q: AgentQuestion
  value: string[]
  onChange: (v: string[]) => void
}): { other: string; toggle: (label: string) => void; typeOther: (text: string) => void } {
  const [other, setOther] = useState('')
  const toggle = (label: string): void =>
    onChange(
      q.multi
        ? value.includes(label)
          ? value.filter((v) => v !== label)
          : [...value, label]
        : [label]
    )
  const typeOther = (text: string): void => {
    setOther(text)
    const kept = q.multi ? value.filter((v) => q.options.some((o) => o.label === v)) : []
    onChange(text.trim() ? [...kept, text.trim()] : kept)
  }
  return { other, toggle, typeOther }
}
