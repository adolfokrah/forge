import type { PromptAnswer } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { CARD_BUTTON, CARD_BUTTON_PRIMARY } from '../lib/classes'

/** Something the AI wants to do: the command (and what it is), then No, Always or This once. */
export function PermissionPrompt({
  note,
  detail,
  sending,
  reply
}: {
  note: string | null
  detail: string | null
  sending: boolean
  reply: (a: PromptAnswer) => Promise<void>
}): React.JSX.Element {
  return (
    <>
      {detail && (
        <pre className="max-h-[200px] overflow-auto rounded-[8px] border border-line bg-ink px-[10px] py-[8px] font-mono text-[13px] leading-[1.5] break-all whitespace-pre-wrap text-paper">
          {detail}
        </pre>
      )}
      {note ? (
        <div className={cn('mb-[10px] leading-[1.5] text-text-muted', detail && 'mt-[8px]')}>
          {note}
        </div>
      ) : (
        <div className="h-[10px]" />
      )}
      <div className="flex flex-wrap items-center gap-[6px]">
        <Button
          variant="ghost"
          className={CARD_BUTTON}
          disabled={sending}
          onClick={() => void reply({ kind: 'permission', decision: 'deny' })}
        >
          No
        </Button>
        <Button
          variant="outline"
          className={CARD_BUTTON}
          disabled={sending}
          title="Don't ask again for this in this project"
          onClick={() => void reply({ kind: 'permission', decision: 'always' })}
        >
          Always
        </Button>
        <Button
          className={CARD_BUTTON_PRIMARY}
          disabled={sending}
          onClick={() => void reply({ kind: 'permission', decision: 'allow' })}
        >
          This once
        </Button>
      </div>
    </>
  )
}
