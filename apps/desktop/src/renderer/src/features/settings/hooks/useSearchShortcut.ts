import { useEffect, useRef } from 'react'

/** ⌘F (Ctrl+F) searches the settings, like VS Code: focuses the search box. */
export function useSearchShortcut(): { search: React.RefObject<HTMLInputElement | null> } {
  const search = useRef<HTMLInputElement>(null)
  // ⌘F (Ctrl+F) searches the settings, like VS Code.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        search.current?.focus()
        search.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return { search }
}
