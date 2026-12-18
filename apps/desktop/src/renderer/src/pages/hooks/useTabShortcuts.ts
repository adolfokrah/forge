import { useEffect, useRef } from 'react'
import { IS_MAC } from '@renderer/lib/osWords'
import { tabForKeys } from '../lib/tab-shortcuts'

/** Opens the pane's tabs from the keyboard (⇧⌘B a browser tab, ⌘J a terminal…), anywhere in a project. */
export function useTabShortcuts(openTab: (id: string) => boolean): void {
  // The latest openTab, so the listener is added once.
  const open = useRef(openTab)
  useEffect(() => {
    open.current = openTab
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const id = tabForKeys(e, IS_MAC)
      if (id && open.current(id)) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
