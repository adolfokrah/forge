import { useUi } from '@renderer/stores/ui'

/** Leaving Connectors or Neon for the project's chat and pane. */
export function useFullPageBack(): { back: () => void } {
  const setProjectPage = useUi((s) => s.setProjectPage)
  return { back: () => setProjectPage(null) }
}
