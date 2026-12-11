import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { COMPUTER } from '@renderer/lib/osWords'

/** The detail page's Features tab: what it adds and what Forge can do in the account. */
export function FeaturesTab({ c }: { c: ConnectorInfo }): React.JSX.Element {
  return (
    <>
      {c.features.length > 0 && (
        <div className="feat-grid">
          {c.features.map((f) => (
            <div key={f.title} className="feat-card">
              <Icon name={f.icon} />
              <div>
                <b>{f.title}</b>
                <p>{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {c.actions.length > 0 && (
        <>
          <h3>What Forge can do{c.account || c.oauth ? ` in your ${c.name} account` : ''}</h3>
          <div className="access">
            {c.actions.map((a) => (
              <div key={a.text}>
                <span>{a.text}</span>
                <span className={cn('pill', a.mode === 'always' ? 'in' : 'low')}>
                  {a.mode === 'always' ? 'Always' : 'Asks you first'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="muted" style={{ marginTop: 16, fontSize: 12 }}>
        <Icon name="lock" size={12} /> Your {c.name} keys stay on this {COMPUTER} and are never sent
        to GitHub.
      </p>
    </>
  )
}
