import { useEffect, useRef, useState } from 'react'
import type { AgentId, AgentUsage, GitHubAccount } from '@shared/models'
import { useAgentList } from '@renderer/queries/agents'
import { useAgentUsage } from '@renderer/queries/usage'
import { useGitHubAccount, useGitHubSignOut } from '@renderer/queries/github'
import { useGitHub } from '@renderer/stores/github'
import { useUi } from '@renderer/stores/ui'
import { accountRows, type AccountRow } from '@renderer/lib/account-rows'
import { COMPUTER } from '../../../lib/osWords'
import { openInstall } from '@renderer/queries/github'

/** The account menu: the AI and GitHub accounts it lists, whether it's open, and its buttons. */
export function useAccountMenu(): {
  rows: AccountRow[]
  usage: Partial<Record<AgentId, AgentUsage>>
  checking: boolean
  detect: () => void
  account: GitHubAccount | null
  signOut: () => void
  open: boolean
  ref: React.RefObject<HTMLDivElement | null>
  toggle: () => void
  connect: () => void
  chooseRepositories: () => void
  openSettings: () => void
} {
  const { agents, checking, detect } = useAgentList()
  const { usage, reload } = useAgentUsage()
  const { account } = useGitHubAccount()
  const signOut = useGitHubSignOut()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const openAppSettings = useUi((s) => s.openAppSettings)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const rows = accountRows(agents, COMPUTER)

  const toggle = (): void => {
    // Fresh numbers each time the menu opens.
    if (!open) reload()
    setOpen((o) => !o)
  }
  const connect = (): void => {
    setOpen(false)
    void startSignIn()
  }
  const chooseRepositories = (): void => void openInstall()
  const openSettings = (): void => {
    setOpen(false)
    openAppSettings()
  }
  return {
    rows,
    usage,
    checking,
    detect,
    account,
    signOut: () => signOut.mutate(),
    open,
    ref,
    toggle,
    connect,
    chooseRepositories,
    openSettings
  }
}
