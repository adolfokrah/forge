import { useEffect, useRef, useState } from 'react'
import type { AgentStatus, Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { billingSection, useUi } from '@renderer/stores/ui'
import { AccessActions, RemoveKey } from '@renderer/features/settings/AgentAccess'
import {
  AGENT_NAMES,
  needsAccessText,
  readyText
} from '@renderer/features/settings/agent-access-text'
import { useSetup } from '@renderer/stores/setup'
import { useGitHub } from '@renderer/stores/github'
import { useModels } from '@renderer/stores/models'
import { useProjects } from '@renderer/stores/projects'
import { defaultAgent, detectAgents, useAgentList } from '@renderer/queries/agents'
import { useModelOptions, useCurrentModel } from '@renderer/queries/models'
import { useGitHubAccount, useGitHubSignOut } from '@renderer/queries/github'
import { useHostingPlan, useHostingStatus } from '@renderer/queries/hosting'
import { AdminStats } from '@renderer/features/admin/AdminStats'
import { useIsAdmin } from '@renderer/queries/admin'
import { BillingPage } from '@renderer/features/hosting/BillingPage'
import { useCurrentProject, useProjectList } from '@renderer/queries/projects'
import { useAppSettings, useProjectsFolder, useSetAppSettings } from '@renderer/queries/settings'
import { ProjectSettingsView } from '@renderer/features/settings/ProjectSettingsView'
import { PROJECT_SECTIONS } from '@renderer/features/settings/sections'
import { useCommands } from '@renderer/features/palette/commands'
import { matchSections } from '@renderer/lib/settings-search'
import { COMPUTER, FILE_MANAGER, OS_NAME } from '@renderer/lib/osWords'

// The one Settings screen. While a project is open, its own settings (secrets, skills,
// notes, permissions) come first, then Forge's. Connectors are set per project, in each
// project's Connectors tab, so they aren't here.

interface Section {
  id: string
  icon: string
  title: string
  /** Words the search box matches, besides the title. */
  terms: string
  body: () => React.JSX.Element
}

const SECTIONS: Section[] = [
  {
    id: 'ai',
    icon: 'sparkle',
    title: 'AI helpers',
    terms: 'claude code codex model install sign in check again',
    body: () => <AiHelpers />
  },
  {
    id: 'accounts',
    icon: 'account',
    title: 'Accounts',
    terms: 'github sign out switch account back up automatically private public copies',
    body: () => <Accounts />
  },
  {
    id: 'hosting',
    icon: 'globe',
    title: 'Hosting & domains',
    terms: 'sites live published domain',
    body: () => <Hosting />
  },
  {
    id: 'appearance',
    icon: 'symbol-color',
    title: 'Appearance',
    terms: 'theme dark light code text size font',
    body: () => <Appearance />
  },
  {
    id: 'projects',
    icon: 'folder',
    title: 'Projects',
    terms: 'folder saved versions automatically preview start',
    body: () => <Projects />
  },
  {
    id: 'privacy',
    icon: 'shield',
    title: 'Privacy',
    terms: 'anonymous usage stats heartbeat telemetry analytics send',
    body: () => <Privacy />
  },
  {
    id: 'shortcuts',
    icon: 'keyboard',
    title: 'Keyboard shortcuts',
    terms: 'keys commands',
    body: () => <Shortcuts />
  }
]

/** Forge's own numbers: only Forge's admins see it (Forge Cloud refuses everyone else). */
const ADMIN_SECTION: Section = {
  id: 'admin',
  icon: 'graph-line',
  title: 'Admin',
  terms: 'stats downloads installs active users revenue customers',
  body: () => <AdminStats />
}

/** Forge Pro and payments: one page each, in their own group of the sidebar. */
const BILLING_SECTIONS: Section[] = [
  {
    id: billingSection('plan'),
    icon: 'star-empty',
    title: 'Plan',
    terms: 'billing pro free upgrade price subscription manage cancel card payment stripe',
    body: () => <BillingPage tab="plan" />
  },
  {
    id: billingSection('usage'),
    icon: 'graph',
    title: 'Usage',
    terms: 'billing requests server time this month spending cap limit alert paused',
    body: () => <BillingPage tab="usage" />
  },
  {
    id: billingSection('invoices'),
    icon: 'file',
    title: 'Invoices',
    terms: 'billing receipts payments stripe download pay',
    body: () => <BillingPage tab="invoices" />
  }
]

/** Sections that are a page of their own (scrolled to the top, not into view). */
const PAGE_IDS = new Set([...BILLING_SECTIONS, ADMIN_SECTION].map((s) => s.id))

export function SettingsPage(): React.JSX.Element {
  const { settingsSection, beforeSettings } = useUi()
  const project = useCurrentProject()
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const main = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  // ⌘F (Ctrl+F) searches the settings, like VS Code.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        search.current?.focus()
        search.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const admin = useIsAdmin()
  const inProject = beforeSettings === 'project' && project ? project : null
  // Three pages: Website (the open project's own settings), Forge, and Billing, where
  // Plan, Usage and Invoices are a page each. Opening from a project lands on Website.
  // Admin, for Forge's admins, is a page of its own like the Billing pages.
  const pages = [...BILLING_SECTIONS, ...(admin ? [ADMIN_SECTION] : [])]
  const all = [...(inProject ? PROJECT_SECTIONS : []), ...SECTIONS, ...pages]
  const current = picked && all.some((s) => s.id === picked) ? picked : all[0].id
  const isProject = PROJECT_SECTIONS.some((s) => s.id === current)
  const billingPage = BILLING_SECTIONS.find((s) => s.id === current)
  const adminPage = admin && current === ADMIN_SECTION.id
  // Searching shows matches from every page, grouped by page.
  const searching = query.trim().length > 0
  const projectShown = inProject
    ? searching
      ? matchSections(PROJECT_SECTIONS, query)
      : isProject
        ? PROJECT_SECTIONS
        : []
    : []
  const forgeShown = searching
    ? matchSections(SECTIONS, query)
    : !isProject && !billingPage && !adminPage
      ? SECTIONS
      : []
  const adminShown = adminPage && !searching ? [ADMIN_SECTION] : []
  const billingShown = searching
    ? matchSections(BILLING_SECTIONS, query)
    : billingPage
      ? [billingPage]
      : []

  const go = (id: string, smooth = true): void => {
    setPicked(id)
    setQuery('')
    // Drawn first (it may be another page), then scrolled to.
    setTimeout(() => {
      if (PAGE_IDS.has(id)) main.current?.scrollTo({ top: 0 })
      else
        main.current
          ?.querySelector(`[data-section="${id}"]`)
          ?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    }, 0)
  }

  // Opened at one section (e.g. "Manage skills" in the chat, or Billing from Publish).
  useEffect(() => {
    if (!settingsSection) return
    const t = setTimeout(() => go(settingsSection.id, false), 150)
    return () => clearTimeout(t)
  }, [settingsSection])

  const navRow = (s: { id: string; icon: string; title: string }): React.JSX.Element => (
    <div
      key={s.id}
      role="button"
      tabIndex={0}
      className={cn('row', !searching && current === s.id && 'selected')}
      onClick={() => go(s.id)}
      onKeyDown={(e) => e.key === 'Enter' && go(s.id)}
    >
      <Icon name={s.icon} size={14} />
      {s.title}
    </div>
  )

  const sections = (list: Section[], billing = false): React.JSX.Element[] =>
    list.map((s) => (
      <div key={s.id} className="set-section" data-section={s.id}>
        <h3>{billing ? `Billing › ${s.title}` : s.title}</h3>
        {s.body()}
      </div>
    ))
  const pageTitle = (title: string): React.JSX.Element | null =>
    searching ? <div className="settings-page-title">{title}</div> : null

  return (
    <div className="settings">
      <nav className="settings-nav" aria-label="Settings sections">
        <div className="settings-search">
          <input
            ref={search}
            className="input"
            type="search"
            placeholder="Search settings"
            aria-label="Search settings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.preventDefault()
                e.stopPropagation()
                setQuery('')
              }
            }}
          />
        </div>
        {inProject && (
          <>
            <div className="settings-group">Website</div>
            {PROJECT_SECTIONS.map(navRow)}
          </>
        )}
        <div className="settings-group">Forge</div>
        {SECTIONS.map(navRow)}
        {admin && navRow(ADMIN_SECTION)}
        <div className="settings-group">Billing</div>
        {BILLING_SECTIONS.map(navRow)}
      </nav>
      <div className="settings-main" ref={main}>
        {inProject && projectShown.length > 0 && (
          <>
            {pageTitle(`Website · ${inProject.name}`)}
            <ProjectSettingsView projectId={inProject.id} shown={projectShown.map((s) => s.id)} />
          </>
        )}
        {forgeShown.length > 0 && (
          <>
            {pageTitle('Forge')}
            {sections(forgeShown)}
          </>
        )}
        {adminShown.length > 0 && sections(adminShown)}
        {billingShown.length > 0 && (
          <>
            {pageTitle('Billing')}
            {sections(billingShown, true)}
          </>
        )}
        {!projectShown.length &&
          !forgeShown.length &&
          !billingShown.length &&
          !adminShown.length && <p className="muted">No settings match “{query.trim()}”.</p>}
      </div>
    </div>
  )
}

/* ---------- AI helpers ---------- */

function AiHelpers(): React.JSX.Element {
  const { agents, checking, detect } = useAgentList()
  const def = defaultAgent(agents)
  const { options } = useModelOptions()
  const current = useCurrentModel()
  const select = useModels((s) => s.select)
  return (
    <>
      {(agents ?? []).map((a) => (
        <AgentCard
          key={a.id}
          agent={a}
          isDefault={def?.id === a.id}
          checking={checking}
          onCheck={detect}
        />
      ))}
      {!agents && (
        <p className="muted">
          <Icon name="loading" spin size={14} /> Looking for AI helpers on this {COMPUTER}…
        </p>
      )}
      <div className="setting" style={{ marginTop: 12 }}>
        <div className="lbl">AI model</div>
        <div className="desc">
          Which model builds your sites. You can also switch it in the chat.
        </div>
        <select
          aria-label="AI model"
          value={current?.id ?? ''}
          onChange={(e) => select(e.target.value)}
        >
          {(options ?? []).map((m) => (
            <option key={m.id} value={m.id} disabled={!m.available}>
              {m.label}
              {m.available ? '' : ` (${m.note ?? 'not available'})`}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}

function AgentCard({
  agent,
  isDefault,
  checking,
  onCheck
}: {
  agent: AgentStatus
  isDefault: boolean
  checking: boolean
  onCheck: () => void
}): React.JSX.Element {
  const { install } = useSetup()
  const progress = useSetup((s) => s.progress[agent.id])
  const login = useSetup((s) => s.progress[agent.id === 'claude' ? 'claude-login' : 'codex-login'])
  const signingIn = login?.state === 'waiting' || login?.state === 'failed'
  const installing = progress?.state === 'running'
  const status = !agent.installed
    ? 'Not set up. Forge downloads it from its maker once.'
    : agent.loggedIn === false
      ? needsAccessText(agent.id)
      : readyText(agent)
  return (
    <div className="provider-card" style={{ marginBottom: 8 }}>
      <div className="pl" style={{ background: agent.id === 'claude' ? '#D97757' : '#3C3C3C' }}>
        {agent.id === 'claude' ? 'C' : 'O'}
      </div>
      <div>
        <div style={{ color: 'var(--fg-strong)' }}>
          {AGENT_NAMES[agent.id]}
          {isDefault && (
            <span className="badge accent" style={{ marginLeft: 6 }}>
              Default
            </span>
          )}
        </div>
        <div className="sub">
          {installing
            ? progress.message
            : signingIn && agent.installed && agent.loggedIn === false
              ? login.message
              : status}
        </div>
      </div>
      {!agent.installed ? (
        <Button
          variant="secondary"
          disabled={installing}
          onClick={() => void install(agent.id).then(detectAgents)}
        >
          {installing ? <Icon name="loading" spin size={14} /> : null}
          Set up
        </Button>
      ) : agent.loggedIn === false ? (
        <AccessActions agent={agent} waiting={login?.state === 'waiting'} />
      ) : (
        <div className="agent-actions">
          <RemoveKey agent={agent} />
          <Button variant="secondary" disabled={checking} onClick={onCheck}>
            {checking ? <Icon name="loading" spin size={14} /> : null}
            Check again
          </Button>
        </div>
      )}
    </div>
  )
}

/* ---------- Accounts ---------- */

function Accounts(): React.JSX.Element {
  const { account } = useGitHubAccount()
  const signOut = useGitHubSignOut()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const settings = useAppSettings()
  const save = useSetAppSettings()
  return (
    <>
      <div className="provider-card">
        <div className="pl" style={{ background: '#24292F' }}>
          <Icon name="github" size={18} />
        </div>
        <div>
          <div style={{ color: 'var(--fg-strong)' }}>GitHub</div>
          <div className="sub">{account ? `Signed in as ${account.login}` : 'Not connected'}</div>
        </div>
        {account ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              onClick={() => void signOut.mutateAsync().then(() => startSignIn())}
            >
              Switch account
            </Button>
            <Button variant="secondary" onClick={() => signOut.mutate()}>
              Sign out
            </Button>
          </div>
        ) : (
          <Button onClick={() => void startSignIn()}>Connect</Button>
        )}
      </div>
      <div className="setting" style={{ marginTop: 12 }}>
        <div className="lbl">Back up to GitHub automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.autoBackup}
            onChange={(e) => save({ autoBackup: e.target.checked })}
          />
          New projects upload every new version to GitHub. When off, you upload when you choose.
        </label>
      </div>
      <div className="setting">
        <div className="lbl">Who can see new GitHub copies</div>
        <div className="desc">What Forge picks first when you save a project to GitHub.</div>
        <select
          aria-label="Who can see new GitHub copies"
          value={settings.newReposPrivate ? 'private' : 'public'}
          onChange={(e) => save({ newReposPrivate: e.target.value === 'private' })}
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
      </div>
    </>
  )
}

/* ---------- Hosting & domains ---------- */

function Hosting(): React.JSX.Element {
  const { projects } = useProjectList()
  const plan = useHostingPlan()
  const pro = plan?.plan === 'pro'
  return (
    <>
      {projects.map((p) => (
        <SiteRow key={p.id} project={p} pro={pro} />
      ))}
      <p className="muted" style={{ fontSize: 12 }}>
        Sites appear here once you publish them with the Publish button in a project. Your plan,
        usage and invoices are under Billing.
      </p>
    </>
  )
}

function SiteRow({ project, pro }: { project: Project; pro: boolean }): React.JSX.Element | null {
  const site = useHostingStatus(project.id)?.site
  const open = useProjects((s) => s.open)
  const { go, openBilling } = useUi()
  if (!site) return null
  return (
    <div className="provider-card" style={{ marginBottom: 8 }}>
      <div className="pl" style={{ background: 'var(--accent)' }}>
        <Icon name="globe" size={16} />
      </div>
      <div>
        <div style={{ color: 'var(--fg-strong)' }}>
          {site.url.replace(/^https:\/\//, '')}{' '}
          <span className="badge" style={{ marginLeft: 4 }}>
            Live
          </span>
        </div>
        <div className="sub">
          {project.name} · {pro ? 'Pro plan' : 'Free plan'}
        </div>
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          open(project.id)
          go('project')
          openBilling('plan')
        }}
      >
        Manage
      </Button>
    </div>
  )
}

/* ---------- Appearance ---------- */

function Appearance(): React.JSX.Element {
  const { theme, setTheme } = useUi()
  const settings = useAppSettings()
  const save = useSetAppSettings()
  return (
    <>
      <div className="setting">
        <div className="lbl">Theme</div>
        <div className="desc">Dark or light.</div>
        <select
          aria-label="Theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value as typeof theme)}
        >
          <option value="dark">Dark Modern</option>
          <option value="light">Light Modern</option>
          <option value="system">Match {OS_NAME}</option>
        </select>
      </div>
      <div className="setting">
        <div className="lbl">Code text size</div>
        <div className="desc">Text size in the Code tab.</div>
        <select
          aria-label="Code text size"
          value={settings.codeFontSize}
          onChange={(e) => save({ codeFontSize: Number(e.target.value) })}
        >
          {[11, 12, 13, 14, 15, 16, 18, 20].map((n) => (
            <option key={n} value={n}>
              {n}
              {n === 13 ? ' (default)' : ''}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}

/* ---------- Projects ---------- */

function Projects(): React.JSX.Element {
  const folder = useProjectsFolder()
  const settings = useAppSettings()
  const save = useSetAppSettings()
  return (
    <>
      <div className="setting">
        <div className="lbl">Where projects are saved</div>
        <div className="desc">
          A folder on this {COMPUTER}. Projects you open from elsewhere stay where they are.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <code className="mono" style={{ fontSize: 12 }}>
            {folder ?? '…'}
          </code>
          <Button
            variant="secondary"
            onClick={() => void window.forge.settings.revealProjectsFolder()}
          >
            Show in {FILE_MANAGER}
          </Button>
        </div>
      </div>
      <div className="setting">
        <div className="lbl">Save versions automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.saveVersions}
            onChange={(e) => save({ saveVersions: e.target.checked })}
          />
          Save a version after every change so you can go back to it. When off, save from History.
        </label>
      </div>
      <div className="setting">
        <div className="lbl">Start the preview automatically</div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.autoStartPreview}
            onChange={(e) => save({ autoStartPreview: e.target.checked })}
          />
          Show the live preview as soon as a project opens. When off, press Start in the preview.
        </label>
      </div>
    </>
  )
}

/* ---------- Privacy ---------- */

function Privacy(): React.JSX.Element {
  const settings = useAppSettings()
  const save = useSetAppSettings()
  return (
    <div className="setting">
      <div className="lbl">Send anonymous usage stats</div>
      <div className="desc">
        Once a day: a random install ID, Forge version, OS and whether an AI is set up. No names,
        projects or code.
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={settings.usageStats}
          onChange={(e) => save({ usageStats: e.target.checked })}
        />
        Help Forge’s makers see how many people use Forge
      </label>
    </div>
  )
}

/* ---------- Keyboard shortcuts ---------- */

function Shortcuts(): React.JSX.Element {
  const commands = useCommands()
  const rows = [
    { label: 'Search commands', keys: ['⌘', 'K'] },
    { label: 'Search commands', keys: ['⌘', '⇧', 'P'] },
    ...commands.filter((c) => c.keys).map((c) => ({ label: c.label, keys: c.keys! }))
  ]
  return (
    <table className="shortcut-table">
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.label}${r.keys.join('')}`}>
            <td>{r.label}</td>
            <td>
              {r.keys.map((k) => (
                <span key={k} className="kbd">
                  {k}
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
