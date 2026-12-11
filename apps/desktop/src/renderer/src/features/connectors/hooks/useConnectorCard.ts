import { useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import { useConnectorToggle } from '@renderer/queries/connectors'
import { useUi } from '@renderer/stores/ui'
import { useConnectors } from '../useConnectors'

/** The chat card's connector, and adding it (then going to set it up if keys are needed). */
export function useConnectorCard(
  projectId: string,
  id: string
): {
  c: ConnectorInfo | undefined
  busy: boolean
  add: (c: ConnectorInfo) => Promise<void>
  openConnectors: (id?: string) => void
  setDraft: (text: string) => void
} {
  const list = useConnectors(projectId)
  const toggle = useConnectorToggle(projectId)
  const { openConnectors, setDraft } = useUi()
  const [busy, setBusy] = useState(false)
  const c = list?.find((x) => x.id === id)

  const add = async (c: ConnectorInfo): Promise<void> => {
    setBusy(true)
    const next = await toggle.mutateAsync({ id: c.id, add: true }).catch(() => null)
    setBusy(false)
    if (!next) return
    const now = next.find((x) => x.id === c.id)
    // Keys still needed: take the person to the place to enter them.
    if (
      now &&
      ((((now.account && !now.account.optional) || now.oauth) && !now.accountConnected) ||
        now.secretsMissing.length)
    )
      openConnectors(c.id)
  }

  return { c, busy, add, openConnectors, setDraft }
}
