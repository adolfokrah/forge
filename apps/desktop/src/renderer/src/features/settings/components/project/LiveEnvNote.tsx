import type { LiveEnv } from '@shared/models'
import { publishedWhen } from '../../lib/live-env'
import { Hint } from '../layout/Hint'

/** Under the secrets: when the live site was published, and what else it runs with. */
export function LiveEnvNote({
  live,
  error
}: {
  live: LiveEnv | null
  error: string | null
}): React.JSX.Element | null {
  if (error) return <Hint>Couldn’t check the live site: {error}</Hint>
  if (!live) return null
  if (!live.known) return <Hint>Publish again to see which of these the live site uses.</Hint>
  return (
    <Hint>
      Live site published {publishedWhen(live.publishedAt)}.
      {!live.server && ' This site has no server code, so only VITE_ values reach the page.'}
      {live.vars.length > 0 && (
        <>
          {' '}
          Also live, from the site’s own config:{' '}
          <span className="font-mono text-[11.5px]">{live.vars.join(', ')}</span>.
        </>
      )}
    </Hint>
  )
}
