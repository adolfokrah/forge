import type { EnvVar } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER } from '@renderer/lib/osWords'
import { useLiveEnv } from '../hooks/useLiveEnv'
import { useSecrets } from '../hooks/useSecrets'
import { LiveEnvBadge } from './LiveEnvBadge'
import { LiveEnvNote } from './LiveEnvNote'
import { Saved } from './Saved'

/**
 * Secrets & keys: the project's .env.local values, edited as rows and saved together. For a
 * published project, each row also says where it stands against the live site.
 */
export function Secrets({
  projectId,
  initial
}: {
  projectId: string
  initial: EnvVar[]
}): React.JSX.Element {
  const { rows, dirty, error, savedAt, update, remove, add, save } = useSecrets(projectId, initial)
  const live = useLiveEnv(projectId)

  return (
    <div className="set-section">
      <h3>Secrets &amp; keys</h3>
      <p className="desc">
        API keys and settings your site needs, like a Stripe key. They stay on this {COMPUTER} in
        the project&apos;s <code className="mono">.env.local</code> file and are never saved to
        GitHub. Names starting with <code className="mono">VITE_</code> can be used by the page in
        the browser; keep private keys without it.
      </p>
      <div className="env-table">
        {rows.map((r) => (
          <div key={r.id} className="env-row">
            <input
              className="input mono"
              placeholder="NAME"
              aria-label="Name"
              value={r.key}
              onChange={(e) => update(r.id, { key: e.target.value.replace(/\s/g, '_') })}
            />
            <input
              className="input mono"
              placeholder="value"
              aria-label="Value"
              type={r.shown ? 'text' : 'password'}
              value={r.value}
              onChange={(e) => update(r.id, { value: e.target.value })}
            />
            <LiveEnvBadge row={live.byKey.get(r.key)} />
            <IconButton
              title={r.shown ? 'Hide' : 'Show'}
              onClick={() => update(r.id, { shown: !r.shown })}
            >
              <Icon name={r.shown ? 'eye-closed' : 'eye'} />
            </IconButton>
            <IconButton title="Remove" onClick={() => remove(r.id)}>
              <Icon name="trash" />
            </IconButton>
          </div>
        ))}
        {!rows.length && (
          <p className="muted" style={{ margin: 0 }}>
            No secrets yet.
          </p>
        )}
      </div>
      {live.published && <LiveEnvNote live={live.live} error={live.error} />}
      <div className="set-actions">
        <Button variant="secondary" onClick={add}>
          <Icon name="add" size={14} /> Add secret
        </Button>
        <Button disabled={!dirty} onClick={() => void save()}>
          Save
        </Button>
        {!dirty && <Saved at={savedAt} />}
        {dirty && <span className="muted">The preview restarts when you save.</span>}
      </div>
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}
