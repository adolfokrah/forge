import { useEffect, useState } from 'react'
import { useUi } from '@renderer/stores/ui'

const dark = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)')

/** The theme in use right now ("system" resolved against macOS). */
export function useResolvedTheme(): 'dark' | 'light' {
  const theme = useUi((s) => s.theme)
  const [systemDark, setSystemDark] = useState(() => dark().matches)
  useEffect(() => {
    const mq = dark()
    const on = (): void => setSystemDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
}

/** Applies the theme to the whole window (workbench tokens switch on data-theme). */
export function useApplyTheme(): void {
  const resolved = useResolvedTheme()
  useEffect(() => {
    document.documentElement.dataset.platform = window.forge.app.platform
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    // Windows/Linux draw their window buttons over the title bar; match the theme.
    if (window.forge.app.platform !== 'darwin') void window.forge.app.titlebarTheme(resolved)
  }, [resolved])
}
