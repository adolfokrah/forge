import { useUi } from '@renderer/stores/ui'
import { useResolvedTheme } from '@renderer/hooks/useResolvedTheme'
import { useProjects } from '@renderer/stores/projects'

/** The status bar's theme switch, and the project it shows (only on the project page). */
export function useStatusBar(): {
  theme: 'dark' | 'light' | 'system'
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  resolved: 'dark' | 'light'
  projectId: string | null
} {
  const { theme, setTheme } = useUi()
  const resolved = useResolvedTheme()
  const page = useUi((st) => st.page)
  const currentId = useProjects((st) => st.currentId)
  const projectId = page === 'project' ? currentId : null
  return { theme, setTheme, resolved, projectId }
}
