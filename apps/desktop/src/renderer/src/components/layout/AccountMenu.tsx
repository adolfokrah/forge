import { useEffect, useRef, useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useAgents } from '@renderer/stores/agents'
import { useUsage } from '@renderer/stores/usage'
import { UsageBars } from '@renderer/components/UsageBars'
import { useGitHub } from '@renderer/stores/github'
import { COMPUTER } from '../../lib/osWords'

/** Which AI accounts Forge is using on this Mac. */
export function AccountMenu(): React.JSX.Element {
  const { agents, checking, detect } = useAgents()
  const { usage, load } = useUsage()
  const github = useGitHub()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Fresh numbers each time the menu opens.
  useEffect(() => {
    if (open) void load()
  }, [open, load])

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const rows = (agents ?? []).map((a) => {
    const name = a.id === 'claude' ? 'Claude' : 'ChatGPT'
    const detail = !a.installed
      ? `Not set up on this ${COMPUTER}`
      : a.loggedIn === false
        ? 'Not signed in'
        : a.account
          ? `${a.account}${a.plan ? ` · ${a.plan} plan` : ''}`
          : 'Signed in'
    return { id: a.id, name, detail, ok: a.installed && a.loggedIn !== false }
  })

  return (
    <div className="model-picker" ref={ref}>
      <IconButton title="Accounts" className={open ? 'on' : ''} onClick={() => setOpen((o) => !o)}>
        <Icon name="account" />
      </IconButton>
      {open && (
        <div className="menu account-menu">
          <div className="menu-label">AI accounts on this {COMPUTER}</div>
          {rows.map((r) => (
            <div key={r.id} className="account-row" data-agent={r.id}>
              <BrandIcon family={r.id === 'claude' ? 'claude' : 'gpt'} size={18} />
              <div className="menu-text">
                {r.name}
                <small>{r.detail}</small>
                {r.ok && <UsageBars usage={usage[r.id]} />}
              </div>
              <Icon
                name={r.ok ? 'pass-filled' : 'circle-large-outline'}
                className={r.ok ? 'ok' : 'muted'}
                size={14}
              />
            </div>
          ))}
          <div className="menu-label">GitHub</div>
          <div className="account-row" data-agent="github">
            <Icon name="github" size={18} />
            <div className="menu-text">
              {github.account ? `Signed in as ${github.account.login}` : 'Not connected'}
              <small>
                {github.account
                  ? 'Save, sync and share projects on GitHub.'
                  : 'Connect to save projects to GitHub or open them from there.'}
              </small>
              {github.account && (
                <a
                  className="link"
                  style={{ fontSize: 11 }}
                  onClick={() => void window.forge.github.openInstall()}
                >
                  Choose which repositories Forge can use
                </a>
              )}
            </div>
            {github.account ? (
              <button
                type="button"
                className="btn secondary"
                style={{ height: 22 }}
                onClick={() => void github.signOut()}
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                style={{ height: 22 }}
                onClick={() => {
                  setOpen(false)
                  void github.startSignIn()
                }}
              >
                Connect
              </button>
            )}
          </div>
          <button
            type="button"
            className="menu-row"
            disabled={checking}
            onClick={() => void detect()}
          >
            <Icon name="refresh" spin={checking} size={14} />
            <span className="menu-text">Check again</span>
          </button>
        </div>
      )}
    </div>
  )
}
