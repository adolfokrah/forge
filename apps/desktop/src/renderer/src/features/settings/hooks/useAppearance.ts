import type { ThemeId } from '@renderer/lib/themes'
import { useUi } from '@renderer/stores/ui'

/** The window's theme and changing it. */
export function useAppearance(): {
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
  panels: 'rounded' | 'flat'
  setPanels: (panels: 'rounded' | 'flat') => void
} {
  const { theme, setTheme, panels, setPanels } = useUi()
  return { theme, setTheme, panels, setPanels }
}
