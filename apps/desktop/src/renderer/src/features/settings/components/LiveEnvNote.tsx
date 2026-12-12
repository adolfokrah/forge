import type { LiveEnv } from '@shared/models'

const when = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : ''

/** Under the secrets: what the live site runs with, and what a publish would change. */
export function LiveEnvNote({
  live,
  error
}: {
  live: LiveEnv | null
  error: string | null
}): React.JSX.Element | null {
  if (error) return <p className="muted live-env-note">Couldn’t check the live site: {error}</p>
  if (!live) return null
  if (!live.known)
    return (
      <p className="muted live-env-note">Publish again to see which of these the live site uses.</p>
    )
  const pending = live.rows.filter((r) => r.state === 'changed' || r.state === 'unpublished')
  const removed = live.rows.filter((r) => r.state === 'removed')
  return (
    <div className="muted live-env-note">
      <p>
        Live site published {when(live.publishedAt)}.
        {pending.length > 0 && ' Publish to send the changed and new values.'}
        {!live.server && ' This site has no server code, so only VITE_ values reach the page.'}
      </p>
      {removed.length > 0 && (
        <p>
          Still on the live site but not here:{' '}
          {removed.map((r) => (
            <code key={r.key} className="mono">
              {r.key}
            </code>
          ))}
          . Publishing again removes them.
        </p>
      )}
      {live.vars.length > 0 && (
        <p>
          Also live, from the site’s own config:{' '}
          {live.vars.map((v) => (
            <code key={v} className="mono">
              {v}
            </code>
          ))}
        </p>
      )}
    </div>
  )
}
