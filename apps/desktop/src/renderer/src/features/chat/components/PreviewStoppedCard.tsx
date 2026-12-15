import { Monitor, Sparkle as Sparkles } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Card } from '@renderer/components/ui/card'
import { cn } from '@renderer/lib/cn'
import { usePreviewStopped } from '../hooks/usePreviewStopped'
import { CARD, CARD_BUTTON_PRIMARY, CARD_TITLE } from '../lib/classes'

/** "Preview stopped" at the end of the chat when the site couldn't start (frame preview-problems). */
export function PreviewStoppedCard({
  projectId,
  hasMessages
}: {
  projectId: string
  /** Only in a chat that has begun: a new chat's setup card already covers a first start. */
  hasMessages: boolean
}): React.JSX.Element | null {
  const { stopped, fix, canAsk } = usePreviewStopped(projectId)
  if (!stopped || !hasMessages) return null
  return (
    <Card className={cn(CARD, 'flex-none')}>
      <div className={CARD_TITLE}>
        <Monitor />
        Preview stopped
      </div>
      <div className="mb-[10px] leading-[1.5] text-text-muted">
        The site couldn&apos;t start. Forge can fix it.
      </div>
      {canAsk && (
        <div className="flex">
          <Button className={CARD_BUTTON_PRIMARY} onClick={fix}>
            <Sparkles className="size-3" />
            Let Forge fix it
          </Button>
        </div>
      )}
    </Card>
  )
}
