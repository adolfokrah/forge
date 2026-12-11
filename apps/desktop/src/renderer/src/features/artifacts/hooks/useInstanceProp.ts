import { useState } from 'react'

/** One instance property's typed text, saved (or cleared) when it's left. */
export function useInstanceProp(
  value: string | undefined,
  onSet: (value: string | null) => void
): { text: string; setText: (text: string) => void; commit: () => void } {
  const [text, setText] = useState(value ?? '')
  const commit = (): void => {
    if (text === (value ?? '')) return
    onSet(text === '' ? null : text)
  }
  return { text, setText, commit }
}
