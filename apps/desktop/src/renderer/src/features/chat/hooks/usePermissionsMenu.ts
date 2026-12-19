import { useState } from 'react'
import type { PermissionLevel } from '@shared/models'
import { useAppSettings, useSetAppSettings } from '@renderer/queries/settings'
import type { ChatPrefsState } from './useChatPrefs'
import { useComposerOptions } from '../composerOptions'
import { PERMISSION_OPTIONS } from '../lib/constants'
import type { IconName } from '@renderer/lib/icons'

/** What the Permissions menu shows and does, whichever level it edits. */
export interface PermissionsMenuState {
  level: PermissionLevel | null
  label: string
  icon: IconName
  choose: (level: string) => void
  confirming: boolean
  setConfirming: (open: boolean) => void
  skipAll: () => void
  planFirst: boolean
  setPlanFirst: (on: boolean) => void
}

/** The composer's Permissions menu for the open chat: its own level (skipping all is confirmed first), and "Plan first". */
export function usePermissionsMenu(chat: ChatPrefsState): PermissionsMenuState {
  return usePermissionsMenuFor(chat.permissions, (level) => chat.set({ permissions: level }))
}

/** Home's Permissions menu: the level a new project starts with (Settings' default). */
export function useNewProjectPermissionsMenu(): PermissionsMenuState {
  const { defaultPermissions } = useAppSettings()
  const setSettings = useSetAppSettings()
  return usePermissionsMenuFor(defaultPermissions, (level) =>
    setSettings({ defaultPermissions: level })
  )
}

function usePermissionsMenuFor(
  level: PermissionLevel | null,
  setLevel: (level: PermissionLevel) => void
): PermissionsMenuState {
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
