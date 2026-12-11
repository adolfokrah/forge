import { Icon } from '@renderer/components/ui/Icon'
import { EXAMPLES } from '@renderer/features/artifacts/lib/constants'

/** An empty board, as the app shows it: what the board is for and requests to start from. */
export function ArtEmpty(): React.JSX.Element {
  return (
    <div className="art-empty">
      <div className="art-empty-card" data-tour="art-empty">
        <span className="art-empty-icon">
          <Icon name="layout" size={20} />
        </span>
        <h3>Try ideas here before you build them</h3>
        <p>
          Ask in the chat and the AI sketches frames here. Your site doesn’t change until you build
          one.
        </p>
        <div className="art-examples">
          {EXAMPLES.map((text, i) => (
            <button key={text} type="button" data-tour={i === 0 ? 'art-example' : undefined}>
              <Icon name="comment" size={13} />
              <span>{text}</span>
              <Icon name="arrow-right" size={13} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
