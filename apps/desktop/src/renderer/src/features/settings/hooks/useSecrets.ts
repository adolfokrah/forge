import { useState } from 'react'
import type { EnvVar } from '@shared/models'
import { setProjectEnv } from '@renderer/queries/settings'

const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/

/** The project's secrets as edited rows, saved together to .env.local. */
export function useSecrets(
  projectId: string,
  initial: EnvVar[]
): {
  rows: (EnvVar & { id: string; shown: boolean })[]
  dirty: boolean
  error: string | null
  savedAt: number | null
  update: (id: string, patch: Partial<EnvVar & { shown: boolean }>) => void
  remove: (id: string) => void
  add: () => void
  save: () => Promise<void>
} {
  const [rows, setRows] = useState<(EnvVar & { id: string; shown: boolean })[]>(() =>
    initial.map((v) => ({ ...v, id: crypto.randomUUID(), shown: false }))
  )
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)

  const update = (id: string, patch: Partial<EnvVar & { shown: boolean }>): void => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)))
    if (!('shown' in patch)) setDirty(true)
  }

  const remove = (id: string): void => {
    setRows((x) => x.filter((y) => y.id !== id))
    setDirty(true)
  }

  const add = (): void => {
    setRows((r) => [...r, { id: crypto.randomUUID(), key: '', value: '', shown: true }])
    setDirty(true)
  }

  const save = async (): Promise<void> => {
    const vars = rows
      .filter((r) => r.key.trim())
      .map((r) => ({ key: r.key.trim(), value: r.value }))
    const bad = vars.find((v) => !ENV_KEY.test(v.key))
    if (bad) return setError(`"${bad.key}": names can use letters, numbers and _ only.`)
    const res = await setProjectEnv(projectId, vars)
    if (!res.success) return setError(res.error.message)
    setError(null)
    setDirty(false)
    setSavedAt(Date.now())
  }

  return { rows, dirty, error, savedAt, update, remove, add, save }
}
