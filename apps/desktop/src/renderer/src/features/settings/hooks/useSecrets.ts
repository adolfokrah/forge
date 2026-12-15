import { useState } from 'react'
import type { EnvVar } from '@shared/models'
import { setProjectEnv } from '@renderer/queries/settings'
import { withSecret } from '../lib/secrets'

/**
 * The project's secrets, saved to .env.local as each one is added, changed or removed
 * (the preview restarts with them).
 */
export function useSecrets(
  projectId: string,
  initial: EnvVar[]
): {
  vars: EnvVar[]
  error: string | null
  /** Adds or changes one secret (null removes it); false when saving failed. */
  put: (key: string, value: string | null) => Promise<boolean>
} {
  const [vars, setVars] = useState(initial)
  const [error, setError] = useState<string | null>(null)

  const put = async (key: string, value: string | null): Promise<boolean> => {
    const next = withSecret(vars, key, value)
    const res = await setProjectEnv(projectId, next)
    if (!res.success) {
      setError(res.error.message)
      return false
    }
    setError(null)
    setVars(next)
    return true
  }

  return { vars, error, put }
}
