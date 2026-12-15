import { Card } from '@renderer/components/ui/card'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  CARD_BUTTON,
  CARD_BUTTON_PRIMARY,
  CARD_HOT
} from '@renderer/features/chat/lib/classes'
import { useConnectorCard } from './hooks/useConnectorCard'

/**
 * Shown in chat where the AI asked for a connector ([connect:<id>]): add it, finish
 * setting it up, or carry on once it's ready (frame chat-notices, .setupc).
 */
export function ConnectorCard({
  projectId,
  id
}: {
  projectId: string
  id: string
}): React.JSX.Element | null {
  const { c, busy, add, openConnectors, carryOn } = useConnectorCard(projectId, id)
  if (!c) return null

  const needsSetup =
    c.added &&
    ((((!!c.account && !c.account.optional) || c.oauth) && !c.accountConnected) ||
      c.secretsMissing.length > 0)
  const ready = c.added && !needsSetup

  return (
    <Card className={cn(CARD, 'flex-row items-center gap-[12px]', !ready && CARD_HOT)}>
      <span className="grid size-9 flex-none place-items-center rounded-[9px] border border-line bg-ink-3 text-[14px] font-medium">
        {c.icon ? <img src={c.icon} alt="" className="size-5" /> : c.name[0]}
      </span>
      <div className="min-w-0 flex-1">
        <b className="block text-[14px] font-medium">{c.name}</b>
        <div className="text-[12.5px] text-text-faint">
          {ready
            ? `${c.name} is ready for this project.`
            : needsSetup
              ? 'Almost there: it needs a key.'
              : c.tagline}
        </div>
      </div>
      {ready ? (
        <span className="flex flex-none gap-[6px]">
          <Button
            variant="outline"
            className={CARD_BUTTON}
            title={`Open ${c.name} in Connectors`}
            onClick={() => openConnectors(c.id)}
          >
            View
          </Button>
          <Button
            className={CARD_BUTTON_PRIMARY}
            title="Tells the AI to carry on"
            onClick={() => carryOn(`${c.name} is set up. Please continue.`)}
          >
            Continue
          </Button>
        </span>
      ) : needsSetup ? (
        <Button className={CARD_BUTTON_PRIMARY} onClick={() => openConnectors(c.id)}>
          Finish setting up
        </Button>
      ) : (
        <Button
          className={CARD_BUTTON_PRIMARY}
          disabled={busy}
          title={`Add ${c.name} to this project`}
          onClick={() => void add(c)}
        >
          Add
        </Button>
      )}
    </Card>
  )
}
