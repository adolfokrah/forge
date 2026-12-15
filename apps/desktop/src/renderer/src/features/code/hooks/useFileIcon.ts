import { useResolvedTheme } from '@renderer/hooks/useResolvedTheme'
import { materialIconUrl } from '../lib/material-icons'

/** The VS Code (Material Icon Theme) picture for a file or folder, in the app's theme. */
export function useFileIcon(name: string, kind: 'file' | 'dir', open = false): string | null {
  const light = useResolvedTheme() === 'light'
  return materialIconUrl(name, kind, { open, light })
}
