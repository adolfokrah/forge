import { useState } from 'react'
import type { StradaPageId } from '../content/app-mock'

/** The Strada shop in the homepage window's preview: the open page and what's in the bag. */
export function useStradaShop(): {
  page: StradaPageId
  bag: number
  added: boolean
  go: (page: StradaPageId) => void
  add: () => void
} {
  const [page, go] = useState<StradaPageId>('home')
  const [bag, setBag] = useState(2)
  const [added, setAdded] = useState(false)
  const add = (): void => {
    setBag((n) => n + 1)
    setAdded(true)
  }
  return { page, bag, added, go, add }
}
