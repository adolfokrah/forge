import { useRef, useState } from 'react'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi, useArtifactStyleVars } from '@renderer/queries/artifacts'
import type { StyleVar } from '../types'

/**
 * The variables in style.css, and saving a change to one (once it settles): written at
 * once, and every frame follows, no AI involved.
 */
export function useStyleVars({ projectId, version }: { projectId: string; version: number }): {
  list: StyleVar[]
  error: string | null
  save: (name: string, value: string, wait?: number) => void
} {
  const vars = useArtifactStyleVars(projectId, version)
  const [error, setError] = useState<string | null>(null)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const save = (name: string, value: string, wait = 300): void => {
    clearTimeout(timers.current.get(name))
    timers.current.set(
      name,
      setTimeout(() => {
        void artifactsApi()
          .setStyleVar(projectId, name, value)
          .then((res) => {
            setError(res.success ? null : res.error.message)
            if (res.success)
              void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
          })
      }, wait)
    )
  }
  const list = vars.data ?? []
  return { list, error, save }
}
