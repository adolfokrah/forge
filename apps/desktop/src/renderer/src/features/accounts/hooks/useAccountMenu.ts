import { useState } from 'react'
import type { AgentId, AgentUsage, GitHubAccount } from '@shared/models'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useAgentUsage } from '@renderer/queries/usage'
import { useHarnesses } from '@renderer/queries/harnesses'
import { useGitHubAccount, useGitHubSignOut } from '@renderer/queries/github'
import { useGitHub } from '@renderer/stores/github'
import { useUi } from '@renderer/stores/ui'
import { accountRows, type AccountRow } from '@renderer/lib/account-rows'
import { openInstall } from '@renderer/queries/github'

/** The account menu: the AI and GitHub accounts it lists, whether it's open, and its buttons. */
export function useAccountMenu(): {
  rows: AccountRow[]
  usage: Partial<Record<AgentId, AgentUsage>>
  defaultId: AgentId | null
  checking: boolean
  detect: () => void
  account: GitHubAccount | null
  signOut: () => void
  open: boolean
  setOpen: (open: boolean) => void
  connect: () => void
  chooseRepositories: () => void
  openSettings: () => void
} {
  const { agents, checking, detect } = useAgentList()
  const harnesses = useHarnesses()
  const { usage, reload } = useAgentUsage()
  const { account } = useGitHubAccount()
  const signOut = useGitHubSignOut()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const openAppSettings = useUi((s) => s.openAppSettings)
  const [open, setOpenState] = useState(false)

  const setOpen = (next: boolean): void => {
    // Fresh numbers each time the menu opens.
    if (next && !open) reload()
    setOpenState(next)
  }
  const connect = (): void => {
    setOpenState(false)
    void startSignIn()
  }
  const chooseRepositories = (): void => void openInstall()
  const openSettings = (): void => {
    setOpenState(false)
    openAppSettings()
  }
  return {
    rows: accountRows(agents, harnesses),
    usage,
    defaultId: defaultAgent(agents)?.id ?? null,
    checking,
    detect,
    account,
    signOut: () => signOut.mutate(),
    open,
    setOpen,
    connect,
    chooseRepositories,
    openSettings
  }
}
