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
