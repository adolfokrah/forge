import { useEffect, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { lookOf, type ThemeLook } from '@renderer/lib/themes'

const dark = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)')

/** The look in use right now: "system" resolved against the OS, a palette theme on its mode. */
export function useResolvedLook(): ThemeLook {
  const theme = useUi((s) => s.theme)
  const [systemDark, setSystemDark] = useState(() => dark().matches)
  useEffect(() => {
    const mq = dark()
    const on = (): void => setSystemDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return lookOf(theme, systemDark)
}

/** Dark or light, right now (a palette theme counts as the mode it is drawn on). */
export function useResolvedTheme(): 'dark' | 'light' {
  return useResolvedLook().mode
}
