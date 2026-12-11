import { useAppSettings } from '@renderer/queries/settings'
import { useResolvedTheme } from '@renderer/hooks/useResolvedTheme'

/** The editor's font size and Monaco theme, from settings and the app's theme. */
export function useEditorLook(): { codeFontSize: number; theme: string } {
  const { codeFontSize } = useAppSettings()
  const theme = useResolvedTheme() === 'light' ? 'forge-light' : 'forge-dark'
  return { codeFontSize, theme }
}
