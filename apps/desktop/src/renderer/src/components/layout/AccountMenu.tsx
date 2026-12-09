import { useEffect, useRef, useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useAgentList } from '@renderer/queries/agents'
import { useAgentUsage } from '@renderer/queries/usage'
import { useGitHubAccount, useGitHubSignOut } from '@renderer/queries/github'
import { UsageBars } from '@renderer/components/UsageBars'
import { useGitHub } from '@renderer/stores/github'
import { COMPUTER } from '../../lib/osWords'
import { useUi } from '@renderer/stores/ui'

/** Which AI accounts Forge is using on this Mac. */
export function AccountMenu(): React.JSX.Element {
  const { agents, checking, detect } = useAgentList()
  const { usage, reload } = useAgentUsage()
  const { account } = useGitHubAccount()
  const signOut = useGitHubSignOut()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const openAppSettings = useUi((s) => s.openAppSettings)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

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
      <IconButton
        title="Accounts"
        className={open ? 'on' : ''}
        onClick={() => {
          // Fresh numbers each time the menu opens.
          if (!open) reload()
          setOpen((o) => !o)
        }}
      >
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
              {account ? `Signed in as ${account.login}` : 'Not connected'}
              <small>
                {account
                  ? 'Save, sync and share projects on GitHub.'
                  : 'Connect to save projects to GitHub or open them from there.'}
              </small>
              {account && (
                <a
                  className="link"
                  style={{ fontSize: 11 }}
                  onClick={() => void window.forge.github.openInstall()}
                >
                  Choose which repositories Forge can use
                </a>
              )}
            </div>
            {account ? (
              <button
                type="button"
                className="btn secondary"
                style={{ height: 22 }}
                onClick={() => signOut.mutate()}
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
                  void startSignIn()
                }}
              >
                Connect
              </button>
            )}
          </div>
          <button type="button" className="menu-row" disabled={checking} onClick={detect}>
            <Icon name="refresh" spin={checking} size={14} />
            <span className="menu-text">Check again</span>
          </button>
          <div className="menu-sep" />
          <button
            type="button"
            className="menu-row"
            onClick={() => {
              setOpen(false)
              openAppSettings()
            }}
          >
            <Icon name="settings-gear" size={14} />
            <span className="menu-text">Settings</span>
            <span className="muted" style={{ fontSize: 11 }}>
              ⌘,
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
