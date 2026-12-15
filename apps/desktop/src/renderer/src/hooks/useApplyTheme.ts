import { useEffect } from 'react'
import { appPlatform, setTitlebarTheme } from '@renderer/queries/app'
import { useResolvedTheme } from './useResolvedTheme'

/** Applies the theme to the whole window (workbench tokens switch on data-theme). */
export function useApplyTheme(): void {
  const resolved = useResolvedTheme()
  useEffect(() => {
    document.documentElement.dataset.platform = appPlatform()
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    // The window buttons (Windows/Linux) and the sidebar's blur follow the theme.
    setTitlebarTheme(resolved)
  }, [resolved])
}
