import { useEffect } from 'react'
import type { BeforeMount } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import { useAppSettings } from '@renderer/queries/settings'
import { useResolvedTheme } from '@renderer/hooks/useResolvedTheme'
import { editorTheme, readEditorColors } from '../lib/editor-theme'

const THEME = 'forge-pane'

/** Defines the Code tab's theme from the page's colours as they are now. */
function defineTheme(m: typeof monaco, dark: boolean): void {
  m.editor.defineTheme(
    THEME,
    editorTheme(readEditorColors(getComputedStyle(document.documentElement)), dark)
  )
}

/**
 * The editor's font size (Settings) and its theme, drawn from the design tokens; the theme
 * is defined before the editor mounts and again whenever the app's theme switches.
 */
export function useEditorLook(): { codeFontSize: number; theme: string; beforeMount: BeforeMount } {
  const { codeFontSize } = useAppSettings()
  const dark = useResolvedTheme() !== 'light'

  // The page's colours change once its data-theme does; follow that, not the setting.
  useEffect(() => {
    const apply = (): void => {
      defineTheme(monaco, document.documentElement.dataset.theme !== 'light')
      monaco.editor.setTheme(THEME)
    }
    apply()
    const watch = new MutationObserver(apply)
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => watch.disconnect()
  }, [dark])

  return { codeFontSize, theme: THEME, beforeMount: (m) => defineTheme(m, dark) }
}
