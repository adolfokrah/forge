import type { PromptAnswer } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'

/** Something the AI wants to do: no, always, or this once. */
export function PermissionPrompt({
  title,
  detail,
  sending,
  reply
}: {
  title: string
  detail: string | null
  sending: boolean
  reply: (a: PromptAnswer) => Promise<void>
}): React.JSX.Element {
  return (
    <>
      <div className="ask-text">{title}</div>
      {detail && <pre className="code-peek ask-detail">{detail}</pre>}
      <div className="ask-actions">
        <Button
          variant="secondary"
          disabled={sending}
          onClick={() => void reply({ kind: 'permission', decision: 'deny' })}
        >
          Don’t allow
        </Button>
        <Button
          variant="secondary"
          disabled={sending}
          title="Don't ask again for this in this project"
          onClick={() => void reply({ kind: 'permission', decision: 'always' })}
        >
          Always allow
        </Button>
        <Button
          disabled={sending}
          onClick={() => void reply({ kind: 'permission', decision: 'allow' })}
        >
          Allow
        </Button>
      </div>
    </>
  )
}
