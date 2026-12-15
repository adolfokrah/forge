import { useState } from 'react'
import type { PermissionLevel } from '@shared/models'
import { setProjectPermissions } from '@renderer/queries/settings'

/** How much the AI asks before acting in this project; skipping them all is confirmed first. */
export function usePermissions(
  projectId: string,
  initial: PermissionLevel
): {
  level: PermissionLevel
  confirming: boolean
  setConfirming: (confirming: boolean) => void
  /** A level picked: saved, except "skip", which asks first. */
  choose: (next: PermissionLevel) => void
  save: (next: PermissionLevel) => Promise<void>
} {
  const [level, setLevel] = useState(initial)
  const [confirming, setConfirming] = useState(false)
  const save = async (next: PermissionLevel): Promise<void> => {
    const res = await setProjectPermissions(projectId, next)
    if (res.success) setLevel(next)
    setConfirming(false)
  }
  const choose = (next: PermissionLevel): void =>
    next === 'skip' ? setConfirming(true) : void save(next)
  return { level, confirming, setConfirming, choose, save }
}
