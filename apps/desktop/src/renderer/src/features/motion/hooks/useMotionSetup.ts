import { useState } from 'react'
import type { MotionRuntimeStatus } from '@shared/models'
import { installMotion, useMotionStatus } from '@renderer/queries/motion'

/** Whether Motion's video tools are ready, and setting them up. */
export function useMotionSetup(): {
  status: MotionRuntimeStatus | null
  install: () => void
  error: string | null
} {
  const status = useMotionStatus()
  const [error, setError] = useState<string | null>(null)
  const install = (): void => {
    setError(null)
    installMotion().catch((e: Error) => setError(e.message))
  }
  return { status, install, error: error ?? status?.error ?? null }
}
