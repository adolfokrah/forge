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
    // Windows/Linux draw their window buttons over the title bar; match the theme.
    if (appPlatform() !== 'darwin') setTitlebarTheme(resolved)
  }, [resolved])
}
