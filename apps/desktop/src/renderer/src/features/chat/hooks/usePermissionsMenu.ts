import { useState } from 'react'
import type { PermissionLevel } from '@shared/models'
import { useProjectPermissions } from '@renderer/queries/settings'
import { useComposerOptions } from '../composerOptions'
import { PERMISSION_OPTIONS } from '../lib/constants'

/** The composer's Permissions menu: this project's level (skipping all is confirmed first), and "Plan first". */
export function usePermissionsMenu(projectId: string): {
  level: PermissionLevel | null
  label: string
  icon: string
  choose: (level: string) => void
  confirming: boolean
  setConfirming: (open: boolean) => void
  skipAll: () => void
  planFirst: boolean
  setPlanFirst: (on: boolean) => void
} {
  const { level, setLevel } = useProjectPermissions(projectId)
  const { planFirst, setPlanFirst } = useComposerOptions()
  const [confirming, setConfirming] = useState(false)
  const current = PERMISSION_OPTIONS.find((o) => o.id === level)
  return {
    level,
    label: current?.label ?? 'Permissions',
    icon: current?.icon ?? 'shield',
    choose: (next) => {
      if (next === 'skip') setConfirming(true)
      else if (next === 'ask' || next === 'auto') setLevel(next)
    },
    confirming,
    setConfirming,
    skipAll: () => {
      setLevel('skip')
      setConfirming(false)
    },
    planFirst,
    setPlanFirst
  }
}
