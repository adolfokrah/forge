import { useUi } from '@renderer/stores/ui'

/** The window's theme and changing it. */
export function useAppearance(): {
  theme: 'dark' | 'light' | 'system'
  setTheme: (theme: 'dark' | 'light' | 'system') => void
} {
  const { theme, setTheme } = useUi()
  return { theme, setTheme }
}
