import type { ModelOption } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** Send, or while Forge works: Queue (when there's text) and Stop. */
export function SendButtons({
  working,
  text,
  model,
  blocked,
  submit,
  stop
}: {
  working: boolean
  text: string
  model: ModelOption | null
  blocked: boolean
  submit: () => void
  stop: () => void
}): React.JSX.Element {
  return (
    <>
      {working && text.trim() && (
        <button
          type="button"
          className="send-btn"
          title="Queue (Enter): sends when Forge finishes"
          disabled={!model || blocked}
          onClick={submit}
        >
          <Icon name="list-ordered" />
        </button>
      )}
      {working ? (
        <button
          type="button"
          className="send-btn"
          title="Stop"
          style={{ background: 'var(--button2-bg)', color: 'var(--fg)' }}
          onClick={stop}
        >
          <Icon name="debug-stop" />
        </button>
      ) : (
        <button
          type="button"
          className="send-btn"
          title="Send (Enter)"
          disabled={!text.trim() || !model || blocked}
          onClick={submit}
        >
          <Icon name="arrow-up" />
        </button>
      )}
    </>
  )
}
