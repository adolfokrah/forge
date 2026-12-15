import { useState } from 'react'

/** The element react-dnd listens on: set once it exists, so drags elsewhere aren't its business. */
export function useDndRoot(): {
  root: HTMLElement | null
  setRoot: (el: HTMLElement | null) => void
} {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  return { root, setRoot }
}
