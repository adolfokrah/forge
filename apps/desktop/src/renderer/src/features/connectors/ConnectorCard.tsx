import { useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { useUi } from '@renderer/stores/ui'
import { useConnectorToggle } from '@renderer/queries/connectors'
import { useConnectors } from './useConnectors'

/**
 * Shown in chat where the AI asked for a connector ([connect:<id>]): add it, finish
 * setting it up, or carry on once it's ready.
 */
export function ConnectorCard({
  projectId,
  id
}: {
  projectId: string
  id: string
}): React.JSX.Element | null {
  const list = useConnectors(projectId)
  const toggle = useConnectorToggle(projectId)
  const { openConnectors, setDraft } = useUi()
  const [busy, setBusy] = useState(false)
  const c = list?.find((x) => x.id === id)
  if (!c) return null

  const needsSetup =
    c.added &&
    ((((!!c.account && !c.account.optional) || c.oauth) && !c.accountConnected) ||
      c.secretsMissing.length > 0)
  const ready = c.added && !needsSetup

  const add = async (): Promise<void> => {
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

  return (
    <div className="cx-card">
      <span className="pmark cx-mark">{c.icon ? <img src={c.icon} alt="" /> : c.name[0]}</span>
      <div className="cx-card-text">
        <b>{c.name}</b>
        <span className="muted">
          {ready
            ? `${c.name} is ready for this project.`
            : needsSetup
              ? 'Almost there: it needs a key.'
              : c.tagline}
        </span>
      </div>
      {ready ? (
        <Button
          variant="secondary"
          onClick={() => setDraft(`${c.name} is set up. Please continue.`)}
          title="Puts a message in the chat box for you to send"
        >
          <Icon name="play" size={14} /> Continue
        </Button>
      ) : needsSetup ? (
        <Button onClick={() => openConnectors(c.id)}>
          <Icon name="key" size={14} /> Finish setting up
        </Button>
      ) : (
        <Button disabled={busy} onClick={() => void add()}>
          <Icon name="plug" size={14} /> Add {c.name}
        </Button>
      )}
    </div>
  )
}
