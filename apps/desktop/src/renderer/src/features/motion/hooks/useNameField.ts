import { useState } from 'react'

/** A name being typed, starting from the current one. */
export function useNameField(initial: string): {
  name: string
  setName: (name: string) => void
  canSave: boolean
} {
  const [name, setName] = useState(initial)
  return { name, setName, canSave: name.trim().length > 0 }
}
