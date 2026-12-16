import { useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import { useConnectorToggle } from '@renderer/queries/connectors'
import { useUi } from '@renderer/stores/ui'
import { useChat } from '@renderer/stores/chat'
import { useChatLink } from '@renderer/features/artifacts/hooks/useChatLink'
import { useConnectors } from '../useConnectors'

/**
 * The chat card's connector: adding it (then going to set it up if keys are needed), opening
 * its page, and telling the AI to carry on once it's ready.
 */
export function useConnectorCard(
  projectId: string,
  id: string
): {
  c: ConnectorInfo | undefined
  busy: boolean
  add: (c: ConnectorInfo) => Promise<void>
  openConnectors: (id?: string) => void
  /** Tells the AI to carry on: sent now, or left in the chat box while a reply runs. */
  carryOn: (text: string) => void
} {
  const list = useConnectors(projectId)
  const toggle = useConnectorToggle(projectId)
  const { openConnectors, setDraft } = useUi()
  const { model, replying } = useChatLink(projectId)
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

  const carryOn = (text: string): void => {
    if (!model || replying) return setDraft(text)
    void useChat.getState().send(projectId, text, model.id)
  }

  return { c, busy, add, openConnectors, carryOn }
}
