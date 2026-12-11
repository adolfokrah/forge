import { Icon } from '@renderer/components/ui/Icon'
import { EXAMPLES } from '../lib/constants'

/** Before the site has a database: what makes one, and things to ask for. */
export function DatabaseEmpty({
  setDraft
}: {
  setDraft: (text: string) => void
}): React.JSX.Element {
  return (
    <div className="preview-empty">
      <div className="db-empty">
        <Icon name="database" size={28} />
        <h3>No database yet</h3>
        <p className="muted">
          Forge creates it in your Neon account the first time you ask for something that saves
          data. Try one of these:
        </p>
        <div className="db-examples">
          {EXAMPLES.map((e) => (
            <button key={e} type="button" className="db-example" onClick={() => setDraft(e)}>
              <Icon name="comment" />
              <span>{e}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
