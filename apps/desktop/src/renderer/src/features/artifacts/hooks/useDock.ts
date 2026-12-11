import { useState } from 'react'

/** Whether the dock's frame-size menu is open. */
export function useDock(): { menu: boolean; setMenu: (open: boolean) => void } {
  const [menu, setMenu] = useState(false)
  return { menu, setMenu }
}
