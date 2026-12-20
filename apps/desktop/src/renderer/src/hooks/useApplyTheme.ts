import { useEffect } from 'react'
import { appPlatform, setTitlebarTheme } from '@renderer/queries/app'
import { useUi } from '@renderer/stores/ui'
import { useResolvedLook } from './useResolvedTheme'

/** Applies the theme to the whole window (workbench tokens switch on data-theme and data-palette). */
export function useApplyTheme(): void {
  const { mode, palette } = useResolvedLook()
  const panels = useUi((s) => s.panels)
  useEffect(() => {
    document.documentElement.dataset.panels = panels
  }, [panels])
  useEffect(() => {
    const root = document.documentElement
    root.dataset.platform = appPlatform()
    root.dataset.theme = mode
    if (palette) root.dataset.palette = palette
    else delete root.dataset.palette
    root.style.colorScheme = mode
    // The window buttons (Windows/Linux) and the sidebar's blur follow the theme.
    setTitlebarTheme(mode)
  }, [mode, palette])
}
