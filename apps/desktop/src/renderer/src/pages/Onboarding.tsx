import type { AgentStatus, SetupProgress, ToolStatus } from '@shared/models'
import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { useAgentList, defaultAgent } from '@renderer/queries/agents'
import { AccessActions } from '@renderer/features/settings/AgentAccess'
import { needsAccessText, readyText } from '@renderer/features/settings/agent-access-text'
import { useSetupTools } from '@renderer/queries/setup'
import { useAppSettings, useSetAppSettings } from '@renderer/queries/settings'
import { useSetup, setupComplete, ONBOARDED } from '@renderer/stores/setup'
import { useUi } from '@renderer/stores/ui'
import { COMPUTER } from '../lib/osWords'

function Progress({ p }: { p: SetupProgress | undefined }): React.JSX.Element | null {
  if (!p || p.state === 'done') return null
  return (
    <div className={p.state === 'failed' ? 'setup-progress bad' : 'setup-progress'}>
      {p.percent !== null && p.state === 'running' && (
        <div className="usage-track">
          <div className="usage-fill" style={{ width: `${p.percent}%` }} />
        </div>
      )}
      <small>
        {p.state === 'running' && <Icon name="loading" spin size={12} />}
        {p.state === 'failed' && <Icon name="error" size={12} />}
        {p.message}
      </small>
    </div>
  )
}

function StateIcon({
  ok,
  busy,
  missing
}: {
  ok: boolean
  busy: boolean
  missing: boolean
}): React.JSX.Element {
  if (busy) return <Icon name="loading" spin />
  if (ok) return <Icon name="pass-filled" className="ok" />
  return missing ? <Icon name="error" className="bad" /> : <Icon name="warning" className="warn" />
}

const TOOL_COPY: Record<ToolStatus['id'], { name: string; why: string; button: string }> = {
  git: {
    name: 'Git',
    why: 'Saves a version after every change, so you can always go back.',
    button: 'Install'
  },
  node: {
    name: 'Node.js',
    why: 'Runs the live preview of your site.',
    button: 'Install for me'
  }
}

function ToolRow({ tool }: { tool: ToolStatus }): React.JSX.Element {
  const { progress, install } = useSetup()
  const p = progress[tool.id]
  const busy = p?.state === 'running' || p?.state === 'waiting'
  const copy = TOOL_COPY[tool.id]
  return (
    <div className="check-item">
      <StateIcon ok={tool.ok} busy={busy} missing={!tool.installed} />
      <div>
        <div className="name">{copy.name}</div>
        <div className="detail">
          {tool.ok
            ? `Ready · version ${tool.version}. ${copy.why}`
            : (tool.note ?? `Not on this ${COMPUTER} yet. ${copy.why}`)}
        </div>
        <Progress p={p} />
      </div>
      {tool.ok ? (
        <span />
      ) : (
        <Button variant="secondary" disabled={busy} onClick={() => void install(tool.id)}>
          {copy.button}
        </Button>
      )}
    </div>
  )
}

const AGENT_COPY = {
  claude: {
    name: 'Claude',
    missing: 'Builds with Claude. Forge downloads it from Anthropic once (about 190 MB).'
  },
  codex: {
    name: 'ChatGPT (Codex)',
    missing:
      'Optional. Builds with GPT models. Forge downloads Codex from OpenAI once (about 150 MB).'
  }
} as const

function AgentRow({
  agent,
  isDefault
}: {
  agent: AgentStatus
  isDefault: boolean
}): React.JSX.Element {
  const { progress, install } = useSetup()
  const copy = AGENT_COPY[agent.id]
  const installing = progress[agent.id]
  const login = progress[agent.id === 'claude' ? 'claude-login' : 'codex-login']
  const busy = installing?.state === 'running' || login?.state === 'waiting'

  let detail: string
  let action: React.JSX.Element = <span />
  if (!agent.installed) {
    detail = copy.missing
    action = (
      <Button variant="secondary" disabled={busy} onClick={() => void install(agent.id)}>
        Set up
      </Button>
    )
  } else if (agent.loggedIn === false) {
    detail = needsAccessText(agent.id)
    action = (
      <AccessActions
        agent={agent}
        disabled={installing?.state === 'running'}
        waiting={login?.state === 'waiting'}
      />
    )
  } else {
    detail = readyText(agent)
    if (isDefault) action = <span className="badge accent">Default</span>
  }

  const ok = agent.installed && agent.loggedIn !== false
  return (
    <div className="check-item">
      <StateIcon ok={ok} busy={busy} missing={!agent.installed && agent.id === 'claude'} />
      <div>
        <div className="name">{copy.name}</div>
        <div className="detail">{detail}</div>
        <Progress p={login ?? installing} />
      </div>
      {action}
    </div>
  )
}

/** What still blocks Continue, in plain words. */
function missingList(tools: ToolStatus[] | null, agentReady: boolean): string[] {
  const out: string[] = []
  for (const t of tools ?? []) if (!t.ok) out.push(t.id === 'git' ? 'Git' : 'Node.js')
  if (!agentReady) out.push('Claude or ChatGPT (set up and signed in)')
  return out
}

export function Onboarding(): React.JSX.Element {
  const { agents, checking, error, detect } = useAgentList()
  // Checked again each time this page opens.
  const { tools, checkTools } = useSetupTools({ fresh: true })
  const go = useUi((s) => s.go)
  const ready = defaultAgent(agents)
  const complete = setupComplete(tools, !!ready)
  const settings = useAppSettings()
  const saveSettings = useSetAppSettings()

  const recheck = (): void => {
    if (checking) return
    detect()
    checkTools()
  }

  return (
    <div className="center-page">
      <div className="onboard">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <img src={logo} width={48} height={48} alt="Forge" />
          <div>
            <h1 className="h1">Welcome to Forge</h1>
            <p className="lede" style={{ marginTop: 2 }}>
              Build websites and apps by chatting. Let&apos;s check this {COMPUTER} has what Forge
              needs. Anything missing installs with one click.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="list-head">
            <span className="section-label">Build tools</span>
            <a className="link" style={{ fontSize: 12 }} onClick={recheck}>
              <Icon name="refresh" spin={checking} size={12} /> Check again
            </a>
          </div>
          <div className="check-list">
            {!tools ? (
              <div className="check-item">
                <Icon name="loading" spin />
                <div>
                  <div className="name">Checking this {COMPUTER}…</div>
                </div>
                <span />
              </div>
            ) : (
              tools.map((t) => <ToolRow key={t.id} tool={t} />)
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="section-label">AI helpers</span>
          <div className="check-list">
            {!agents ? (
              <div className="check-item">
                <Icon name="loading" spin />
                <div>
                  <div className="name">Checking Claude and ChatGPT…</div>
                </div>
                <span />
              </div>
            ) : (
              agents.map((a) => <AgentRow key={a.id} agent={a} isDefault={a.id === ready?.id} />)
            )}
          </div>
          {error && (
            <span className="bad" style={{ fontSize: 12 }}>
              Couldn&apos;t check: {error}
            </span>
          )}
        </div>

        <div className="callout">
          <Icon name="info" className="text-[var(--info)]" />
          <div>
            Forge uses your own Claude and Codex accounts. Your projects stay on this {COMPUTER}, in
            the Forge folder. Tools Forge installs go there too, and never need your password.
          </div>
        </div>

        {/* Said up front, before anything is sent (the first heartbeat waits ten minutes). */}
        <div className="setting">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={settings.usageStats}
              onChange={(e) => saveSettings({ usageStats: e.target.checked })}
            />
            Send anonymous usage stats
          </label>
          <div className="desc">
            Once a day: a random install ID, Forge version, OS and whether an AI is set up. No
            names, projects or code. Change it any time in Settings › Forge › Privacy.
          </div>
        </div>

        <div className="onboard-foot">
          {!complete && tools && agents && (
            <span className="muted" style={{ fontSize: 12 }}>
              Still needed: {missingList(tools, !!ready).join(', ')}
            </span>
          )}
          <Button
            size="lg"
            disabled={!complete}
            onClick={() => {
              try {
                localStorage.setItem(ONBOARDED, '1')
              } catch {
                // storage unavailable: onboarding shows again next time
              }
              go('home')
            }}
          >
            Continue <Icon name="arrow-right" size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
