import { useUi } from '@renderer/stores/ui'

/** The window shell's sidebar: shown or hidden, remembered across launches. */
export function useAppShell(): { sidebarOpen: boolean; setSidebarOpen: (open: boolean) => void } {
  const { sidebarOpen, setSidebarOpen } = useUi()
  return { sidebarOpen, setSidebarOpen }
}
