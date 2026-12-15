import { useEffect, useRef, useState } from 'react'

/**
 * The Settings search box: what's typed, ⌘F (Ctrl+F) to jump to it like VS Code, and
 * Escape to clear it.
 */
export function useSettingsSearch(): {
  search: React.RefObject<HTMLInputElement | null>
  query: string
  setQuery: (query: string) => void
  clear: () => void
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
} {
  const search = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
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
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Escape' && query) {
      e.preventDefault()
      e.stopPropagation()
      setQuery('')
    }
  }
  return { search, query, setQuery, clear: () => setQuery(''), onKeyDown }
}
