import { useState } from 'react'
import type { EnvVar } from '@shared/models'
import { cleanName, secretNameError } from '../lib/secrets'

/** The "add a secret" fields under the table: a name, a value, and adding it. */
export function useSecretAddForm(
  vars: EnvVar[],
  put: (key: string, value: string) => Promise<boolean>
): {
  name: string
  setName: (name: string) => void
  value: string
  setValue: (value: string) => void
  error: string | null
  canAdd: boolean
  submit: (e: React.FormEvent) => Promise<void>
} {
  const [name, setNameRaw] = useState('')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const key = name.trim()
    const bad = secretNameError(key, vars)
    if (bad) return setError(bad)
    setError(null)
    if (await put(key, value)) {
      setNameRaw('')
      setValue('')
    }
  }

  return {
    name,
    setName: (n) => setNameRaw(cleanName(n)),
    value,
    setValue,
    error,
    canAdd: !!name.trim(),
    submit
  }
}
