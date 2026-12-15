import type { ConnectorInfo } from '@shared/models'
import { keyMode, secretProblem, type ConnectorSecret } from '@shared/connector-secrets'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'

/** One of the site's keys (.env.local): saved (with Replace), or the field to enter it. */
export function SecretRow({
  c,
  s,
  siteSecret,
  setup
}: {
  c: ConnectorInfo
  s: ConnectorSecret
  /** One key for the AI and the site (Resend): the site key is the account key unless replaced. */
  siteSecret: string | undefined
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element | null {
  const { values, setValues, replacing, setReplacing, busy, saveSecret, openLink } = setup
  // The account key covers the site too (Resend). Before it's added, the key field above
  // is all that's needed; once saved, say so and offer a separate, safer key. Signed in
  // instead (no key to reuse), the site's key is asked for as usual.
  if (s.name === siteSecret && !replacing[s.name]) {
    if (!c.accountConnected && c.secretsUnset.includes(s.name)) return null
    if (c.accountConnected && !c.secretsUnset.includes(s.name))
      return (
        <div className="cx-setup-row done">
          <Icon name="pass-filled" className="ok" />
          <span>
            Your site can send emails
            {c.signedIn && c.siteKeySecret === s.name && (
              <span className="muted"> · with its own sending-only key</span>
            )}
          </span>
          <a
            className="link"
            title="A key that can only send emails is safer on a live site"
            onClick={() => setReplacing((r) => ({ ...r, [s.name]: true }))}
          >
            {c.signedIn ? 'Replace' : 'Use a separate sending-only key'}
          </a>
        </div>
      )
  }
  if (!c.secretsUnset.includes(s.name) && !replacing[s.name])
    return (
      <div className="cx-setup-row done">
        <Icon name="pass-filled" className="ok" />
        <span>{s.label} saved</span>
        <a className="link" onClick={() => setReplacing((r) => ({ ...r, [s.name]: true }))}>
          Replace
        </a>
      </div>
    )
  const value = values[s.name] ?? ''
  const problem = secretProblem(s, value)
  const mode = keyMode(value)
  return (
    <form
      className="cx-setup-row"
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem) void saveSecret(s.name)
      }}
    >
      <label htmlFor={`sec-${s.name}`}>
        {s.label}
        {s.optional && <span className="muted"> · optional</span>}
        {mode && (
          <span className={cn('badge', mode === 'live' && 'accent')}>
            {mode === 'test' ? 'Test mode' : 'Live: real money'}
          </span>
        )}
      </label>
      <div className="cx-setup-input">
        <input
          id={`sec-${s.name}`}
          className="input"
          type={s.plain ? 'text' : 'password'}
          autoComplete="off"
          placeholder={s.placeholder}
          aria-invalid={!!problem}
          value={value}
          onChange={(e) => setValues((v) => ({ ...v, [s.name]: e.target.value }))}
        />
        <Button type="submit" disabled={busy || !value.trim() || !!problem}>
          Save
        </Button>
      </div>
      {problem && <div className="msg-error">{problem}</div>}
      <small className="muted">
        {s.help}{' '}
        {s.url && (
          <a className="link" onClick={() => s.url && void openLink(c.id, s.url)}>
            Open {c.name}
          </a>
        )}
      </small>
    </form>
  )
}
