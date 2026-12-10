import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { queryClient, unwrap } from '@renderer/lib/query'
import {
  connectorsKey,
  refreshConnectors,
  useConnectorAccount,
  useConnectorOAuth,
  useConnectorSecrets,
  useMakeSiteKey,
  useConnectorToggle
} from '@renderer/queries/connectors'
import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { keyMode, secretProblem } from '@shared/connector-secrets'
import { useUi } from '@renderer/stores/ui'
import { COMPUTER } from '../../lib/osWords'

/** The connector's icon in the rounded tile used across the tab. */
function Mark({ c, large }: { c: ConnectorInfo; large?: boolean }): React.JSX.Element {
  return (
    <span className={cn('pmark cx-mark', large && 'ext-icon')}>
      {c.icon ? <img src={c.icon} alt="" /> : c.name[0]}
    </span>
  )
}

/** One row in the side list, like the VS Code Extensions view. */
function Row({
  c,
  selected,
  onOpen,
  onAdd
}: {
  c: ConnectorInfo
  selected: boolean
  onOpen: () => void
  onAdd: () => void
}): React.JSX.Element {
  const needsSetup =
    c.added &&
    ((((!!c.account && !c.account.optional) || c.oauth) && !c.accountConnected) ||
      c.secretsMissing.length > 0)
  return (
    <div className={cn('cx-row', selected && 'selected')} onClick={onOpen}>
      <Mark c={c} />
      <div className="cx-row-text">
        <div className="cx-row-top">
          <b>{c.name}</b>
          {c.added &&
            (needsSetup ? (
              <span title="Needs setting up">
                <Icon name="warning" className="warn" />
              </span>
            ) : (
              <span title="In this project">
                <Icon name="pass-filled" className="ok" />
              </span>
            ))}
        </div>
        <div className="cx-row-desc">{c.tagline}</div>
        <div className="cx-row-pub">
          <span>{c.publisher}</span>
          {!c.added && (
            <button
              type="button"
              className="btn"
              style={{ height: 18, padding: '0 6px', fontSize: 11 }}
              onClick={(e) => {
                e.stopPropagation()
                onAdd()
              }}
            >
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Section({
  title,
  list,
  render
}: {
  title: string
  list: ConnectorInfo[]
  render: (c: ConnectorInfo) => React.JSX.Element
}): React.JSX.Element | null {
  if (!list.length) return null
  return (
    <details className="cx-group" open>
      <summary>
        <Icon name="chevron-right" />
        {title}
        <span className="badge">{list.length}</span>
      </summary>
      {list.map(render)}
    </details>
  )
}

/** Account key (kept in the Keychain) and the site's keys (.env.local), shown once added. */
function Setup({
  projectId,
  c,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  onChange: (list?: ConnectorInfo[]) => void
}): React.JSX.Element | null {
  const [token, setToken] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [replacing, setReplacing] = useState<Record<string, boolean>>({})
  const [pasteInstead, setPasteInstead] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const account = useConnectorAccount(projectId)
  const oauth = useConnectorOAuth(projectId)
  const secrets = useConnectorSecrets(projectId)
  const siteKey = useMakeSiteKey(projectId)
  if (!c.added || (!c.account && !c.oauth && !c.secrets.length)) return null
  /** One key for the AI and the site (Resend): the site key is the account key unless replaced. */
  const siteSecret = c.account?.siteSecret

  const saveAccount = async (value: string | null): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await account.mutateAsync({ id: c.id, token: value })
      // One key for both: it's also the site's key, unless the site already has its own.
      const site = c.account?.siteSecret
      if (value && site && c.secretsUnset.includes(site))
        onChange(await secrets.mutateAsync({ id: c.id, values: { [site]: value } }))
      else onChange()
      setToken('')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const signIn = async (connect: boolean): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await oauth.mutateAsync({ id: c.id, connect })
      if (!connect && c.account) await account.mutateAsync({ id: c.id, token: null })
      // Signed in: the service makes the site its own key (Resend: sending-only).
      if (connect && c.siteKeySecret && c.secretsUnset.includes(c.siteKeySecret)) {
        try {
          onChange(await siteKey.mutateAsync(c.id))
        } catch (e) {
          setError(
            `Connected, but ${c.name} couldn’t make a key for your site (${(e as Error).message}). Paste one below.`
          )
          onChange()
        }
        return
      }
      onChange()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const saveSecret = async (name: string): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const next = await secrets.mutateAsync({ id: c.id, values: { [name]: values[name] ?? '' } })
      setValues((v) => ({ ...v, [name]: '' }))
      setReplacing((r) => ({ ...r, [name]: false }))
      onChange(next)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cx-setup">
      {c.oauth && c.accountConnected && (
        <div className="cx-setup-row done">
          <Icon name="pass-filled" className="ok" />
          <span>
            {c.oauthAccount ? `Connected as ${c.oauthAccount}` : `${c.name} connected`}
            <span className="muted"> · shared by all your projects</span>
          </span>
          <a
            className="link"
            title={`Signs out of ${c.name} on this ${COMPUTER}`}
            onClick={() => void signIn(false)}
          >
            Disconnect
          </a>
        </div>
      )}
      {c.oauth && !c.accountConnected && (
        <div className="cx-setup-row">
          <Button onClick={() => void signIn(true)} disabled={busy}>
            {busy ? (
              <Icon name="loading" spin size={14} />
            ) : (
              <Icon name="link-external" size={14} />
            )}
            {busy ? 'Waiting for your browser…' : `Connect with ${c.name}`}
          </Button>
          <small className="muted">
            Opens {c.name} in your browser. Approve Forge there and come back; Forge keeps the
            sign-in in your {COMPUTER === 'Mac' ? 'Keychain' : 'secure storage'}.
            {c.siteKeySecret
              ? ' Forge also makes your site its own key that can only send emails.'
              : c.account
                ? ' Or paste a key below.'
                : ''}
            {c.siteKeySecret && c.account && !pasteInstead && (
              <>
                {' '}
                <a className="link" onClick={() => setPasteInstead(true)}>
                  Paste an API key instead
                </a>
              </>
            )}
          </small>
        </div>
      )}
      {c.account &&
        !(c.oauth && c.accountConnected) &&
        !(c.siteKeySecret && !c.accountConnected && !pasteInstead) &&
        (c.accountConnected ? (
          <div className="cx-setup-row done">
            <Icon name="pass-filled" className="ok" />
            <span>
              {c.name} account connected
              <span className="muted"> · shared by all your projects</span>
            </span>
            <a
              className="link"
              title={`Disconnects ${c.name} from every project on this ${COMPUTER}`}
              onClick={() => void saveAccount(null)}
            >
              Disconnect
            </a>
          </div>
        ) : (
          <form
            className="cx-setup-row"
            onSubmit={(e) => {
              e.preventDefault()
              void saveAccount(token)
            }}
          >
            <label htmlFor={`acc-${c.id}`}>{c.account.label}</label>
            <div className="cx-setup-input">
              <input
                id={`acc-${c.id}`}
                className="input"
                type="password"
                autoComplete="off"
                placeholder={c.account.placeholder}
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <Button type="submit" disabled={busy || token.trim().length < 8}>
                Connect
              </Button>
            </div>
            <small className="muted">
              {c.account.help}{' '}
              <a
                className="link"
                onClick={() => void window.forge.connectors.openLink(c.id, c.account!.url)}
              >
                Get a key
              </a>
            </small>
          </form>
        ))}
      {c.secrets.map((s) => {
        // The account key covers the site too (Resend). Before it's added, the key field above
        // is all that's needed; once saved, say so and offer a separate, safer key. Signed in
        // instead (no key to reuse), the site's key is asked for as usual.
        if (s.name === siteSecret && !replacing[s.name]) {
          if (!c.accountConnected && c.secretsUnset.includes(s.name)) return null
          if (c.accountConnected && !c.secretsUnset.includes(s.name))
            return (
              <div key={s.name} className="cx-setup-row done">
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
            <div key={s.name} className="cx-setup-row done">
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
            key={s.name}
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
                <a
                  className="link"
                  onClick={() => s.url && void window.forge.connectors.openLink(c.id, s.url)}
                >
                  Open {c.name}
                </a>
              )}
            </small>
          </form>
        )
      })}
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}

function Detail({
  projectId,
  c,
  all,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  all: ConnectorInfo[]
  onChange: (list?: ConnectorInfo[]) => void
}): React.JSX.Element {
  const [tab, setTab] = useState<'details' | 'features'>('details')
  const setDraft = useUi((s) => s.setDraft)
  const requires = c.requires.map((id) => all.find((x) => x.id === id)?.name ?? id)
  const signIn =
    c.account?.optional && !c.oauth
      ? 'Nothing to set up (a free key raises the limits)'
      : c.account || c.oauth
        ? `Your ${c.name} account`
        : c.secrets.length
          ? c.secrets.map((s) => s.label).join(', ')
          : requires.length
            ? `Uses ${requires.join(', ')}`
            : 'Nothing to set up'

  const toggle = useConnectorToggle(projectId)
  const act = (add: boolean): void =>
    toggle.mutate({ id: c.id, add }, { onSuccess: (next) => onChange(next) })

  return (
    <>
      <header className="ext-head">
        <Mark c={c} large />
        <div className="ext-meta">
          <div className="ext-title">
            <h2>{c.name}</h2>
            {c.added && <span className="pill in">In this project</span>}
          </div>
          <div className="ext-sub">
            <span>{c.publisher}</span>
            <span className="sep">|</span>
            <span>{c.category}</span>
          </div>
          <p>{c.tagline}</p>
          <div className="ext-actions">
            {c.added ? (
              <Button variant="secondary" onClick={() => act(false)}>
                Remove from project
              </Button>
            ) : (
              <Button onClick={() => act(true)}>Add to project</Button>
            )}
            {!c.added && requires.length > 0 && (
              <span className="muted" style={{ fontSize: 12 }}>
                Also adds {requires.join(', ')}
              </span>
            )}
          </div>
          <Setup projectId={projectId} c={c} onChange={onChange} />
        </div>
      </header>
      <nav className="ext-tabs">
        <span className={cn(tab === 'details' && 'active')} onClick={() => setTab('details')}>
          Details
        </span>
        <span className={cn(tab === 'features' && 'active')} onClick={() => setTab('features')}>
          Features
        </span>
      </nav>
      <div className="ext-body">
        <div className="ext-main">
          {tab === 'details' ? (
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
          ) : (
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
                  <h3>
                    What Forge can do{c.account || c.oauth ? ` in your ${c.name} account` : ''}
                  </h3>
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
                <Icon name="lock" size={12} /> Your {c.name} keys stay on this {COMPUTER} and are
                never sent to GitHub.
              </p>
            </>
          )}
        </div>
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
                <a
                  key={l.url}
                  className="link"
                  onClick={() => void window.forge.connectors.openLink(c.id, l.url)}
                >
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
      </div>
    </>
  )
}

/** The project's Connectors tab: list on the left, detail page on the right. */
export function ConnectorsView({
  projectId,
  focus
}: {
  projectId: string
  /** Opens this connector when the tab is asked for it (e.g. from chat). */
  focus: string | null
}): React.JSX.Element {
  const listQ = useQuery({
    queryKey: connectorsKey(projectId),
    queryFn: () => unwrap(window.forge.connectors.list(projectId))
  })
  const list = listQ.data ?? null
  const error = listQ.error?.message ?? null
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(focus)

  // A change returns the new list; use it right away, then let every view look again.
  const load = (next?: ConnectorInfo[]): void => {
    if (next) queryClient.setQueryData(connectorsKey(projectId), next)
    void refreshConnectors(projectId)
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (list ?? []).filter((c) =>
      q ? `${c.name} ${c.tagline} ${c.category} ${c.publisher}`.toLowerCase().includes(q) : true
    )
  }, [list, query])
  const current =
    (list ?? []).find((c) => c.id === picked) ?? shown.find((c) => c.added) ?? shown[0]

  const toggle = useConnectorToggle(projectId)
  const add = (id: string): void => {
    setPicked(id)
    toggle.mutate({ id, add: true }, { onSuccess: (next) => load(next) })
  }
  const row = (c: ConnectorInfo): React.JSX.Element => (
    <Row
      key={c.id}
      c={c}
      selected={current?.id === c.id}
      onOpen={() => setPicked(c.id)}
      onAdd={() => add(c.id)}
    />
  )

  return (
    <div className="code-split connectors-view">
      <div className="cx-side">
        <div className="cx-side-search">
          <div className="cx-search">
            <Icon name="search" />
            <input
              placeholder="Search connectors"
              aria-label="Search connectors"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="cx-side-scroll">
          {error && <div className="msg-error">{error}</div>}
          {!list && !error && (
            <div className="thinking" style={{ padding: 12 }}>
              <Icon name="loading" spin /> Loading…
            </div>
          )}
          {query.trim() ? (
            shown.length ? (
              shown.map(row)
            ) : (
              <div className="cx-empty">No connectors found for “{query}”.</div>
            )
          ) : (
            <>
              <Section title="In this project" list={shown.filter((c) => c.added)} render={row} />
              <Section title="Recommended" list={shown.filter((c) => !c.added)} render={row} />
            </>
          )}
        </div>
      </div>
      <div className="cx-detail-wrap">
        {current && list && (
          <Detail key={current.id} projectId={projectId} c={current} all={list} onChange={load} />
        )}
      </div>
    </div>
  )
}
