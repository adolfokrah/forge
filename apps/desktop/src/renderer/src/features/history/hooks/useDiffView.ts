import { useState } from 'react'

/** Whether a long diff shows all its lines. */
export function useDiffView(): { all: boolean; setAll: (all: boolean) => void } {
  const [all, setAll] = useState(false)
  return { all, setAll }
}
