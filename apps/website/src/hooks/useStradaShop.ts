import { useState } from 'react'
import type { StradaPageId } from '../content/app-mock'

/** The Strada shop in the homepage window's preview: the open page and what's in the bag. */
export interface StradaShop {
  page: StradaPageId
  bag: number
  added: boolean
  go: (page: StradaPageId) => void
  add: () => void
}

export function useStradaShop(): StradaShop {
  const [page, go] = useState<StradaPageId>('home')
  const [bag, setBag] = useState(2)
  const [added, setAdded] = useState(false)
  const add = (): void => {
    setBag((n) => n + 1)
    setAdded(true)
  }
  return { page, bag, added, go, add }
}
