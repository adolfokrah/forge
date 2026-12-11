import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** The detail page's Details tab: what it is, what you can build, and examples to ask. */
export function DetailsTab({
  c,
  setDraft
}: {
  c: ConnectorInfo
  setDraft: (text: string) => void
}): React.JSX.Element {
  return (
    <>
      <p>{c.description}</p>
      {c.canBuild.length > 0 && (
        <>
          <h3>What you can build</h3>
          <ul>
            {c.canBuild.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
      {c.tryAsking.length > 0 && (
        <>
          <h3>Try asking</h3>
          <div className="ext-prompts">
            {c.tryAsking.map((t) => (
              <button
                key={t}
                type="button"
                className="ctx-chip cx-prompt"
                title="Put this in the chat box"
                onClick={() => setDraft(t)}
              >
                <Icon name="comment" />
                {t}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
