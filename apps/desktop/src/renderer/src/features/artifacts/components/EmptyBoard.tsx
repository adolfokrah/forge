import { Icon } from '@renderer/components/ui/Icon'
import { EXAMPLES } from '../lib/constants'

/** An empty page: what the board is for, with requests to start from (or, on Components, Rebuild). */
export function EmptyBoard({
  hasFrames,
  pageName,
  onComponentsPage,
  onRebuild,
  onExample
}: {
  /** The board has frames on other pages. */
  hasFrames: boolean
  pageName: string | undefined
  onComponentsPage: boolean
  onRebuild: () => void
  onExample: (text: string) => void
}): React.JSX.Element {
  return (
    <div className="art-empty">
      <div className="art-empty-card">
        <span className="art-empty-icon">
          <Icon name="layout" size={20} />
        </span>
        <h3>
          {hasFrames
            ? `“${pageName ?? 'This page'}” is empty`
            : 'Try ideas here before you build them'}
        </h3>
        {onComponentsPage ? (
          <>
            <p>
              Components are your site’s buttons, inputs, cards and bigger pieces, built on your
              site style. Each gets a sheet here with all its variants.
            </p>
            <button type="button" className="btn" onClick={onRebuild}>
              <Icon name="refresh" size={13} /> Rebuild from my site
            </button>
          </>
        ) : (
          <p>
            Ask in the chat and the AI sketches frames here. Your site doesn’t change until you
            build one.
          </p>
        )}
        <div className="art-examples" hidden={onComponentsPage}>
          {EXAMPLES.map((t) => (
            <button key={t} type="button" onClick={() => onExample(t)}>
              <Icon name="comment" size={13} />
              <span>{t}</span>
              <Icon name="arrow-right" size={13} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
