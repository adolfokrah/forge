import { useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import { openConnectorLink, useConnectorToggle } from '@renderer/queries/connectors'
import { useUi } from '@renderer/stores/ui'
import { needsSetup } from '../lib/connector-status'

/** The detail panel's tabs. */
export type DetailTab = 'overview' | 'features' | 'settings'

/**
 * A connector's detail panel: its open tab (Settings first while it needs setting up),
 * what it brings along, and adding or removing it.
 */
export function useConnectorDetail({
  projectId,
  c,
  all,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  all: ConnectorInfo[]
  onChange: (list?: ConnectorInfo[]) => void
}): {
  tab: DetailTab
  setTab: (tab: DetailTab) => void
  setDraft: (text: string) => void
  requires: string[]
  signIn: string
  act: (add: boolean) => void
  openLink: typeof openConnectorLink
} {
  const [tab, setTab] = useState<DetailTab>(needsSetup(c) ? 'settings' : 'overview')
  const setDraft = useUi((s) => s.setDraft)
  const requires = c.requires.map((id) => all.find((x) => x.id === id)?.name ?? id)
  const signIn =
    c.account?.optional && !c.oauth
      ? 'Nothing to set up (a free key raises the limits)'
      : c.account || c.oauth
        ? `Your ${c.name} account`
        : c.secrets.length
          ? c.secrets.map((s) => s.label).join(', ')
          : requires.length
            ? `Uses ${requires.join(', ')}`
            : 'Nothing to set up'

  const toggle = useConnectorToggle(projectId)
  const act = (add: boolean): void =>
    toggle.mutate({ id: c.id, add }, { onSuccess: (next) => onChange(next) })

  return { tab, setTab, setDraft, requires, signIn, act, openLink: openConnectorLink }
}
