import { useState, type Dispatch, type SetStateAction } from 'react'
import type { GitHubMenuKind } from '../types'

/** The Save menu: closed, open, or open at "Where should changes go?" (the first upload asks). */
export function useGitHubMenu(): {
  menu: GitHubMenuKind | null
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  onOpenChange: (open: boolean) => void
} {
  const [menu, setMenu] = useState<GitHubMenuKind | null>(null)
  return { menu, setMenu, onOpenChange: (open) => setMenu(open ? 'menu' : null) }
}
