import type { ConnectorInfo } from '@shared/models'

/** The detail page's side panel: category, links and what it needs to sign in. */
export function DetailSide({
  c,
  signIn,
  openLink
}: {
  c: ConnectorInfo
  /** What setting it up asks for, in a few words. */
  signIn: string
  openLink: (id: string, url: string) => Promise<unknown>
}): React.JSX.Element {
  return (
    <aside className="ext-side">
      <section>
        <h4>Category</h4>
        <div className="ext-cats">
          <span className="chip" style={{ height: 22 }}>
            {c.category}
          </span>
        </div>
      </section>
      {c.links.length > 0 && (
        <section>
          <h4>Resources</h4>
          {c.links.map((l) => (
            <a key={l.url} className="link" onClick={() => void openLink(c.id, l.url)}>
              {l.label}
            </a>
          ))}
        </section>
      )}
      <section>
        <h4>More info</h4>
        <dl>
          <dt>Publisher</dt>
          <dd>{c.publisher}</dd>
          <dt>Sign-in</dt>
          <dd>{signIn}</dd>
          {c.needsServer && (
            <>
              <dt>Adds</dt>
              <dd>A small server to your site</dd>
            </>
          )}
        </dl>
      </section>
    </aside>
  )
}
