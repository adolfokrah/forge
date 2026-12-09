import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { useUi } from '@renderer/stores/ui'
import { useResolvedTheme } from '@renderer/lib/theme'
import { OS_NAME } from '../../lib/osWords'
import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import type { UpdateStatus } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'
import { useChat } from '@renderer/stores/chat'
import { useGitHubStatus } from '@renderer/queries/github'
import { useHostingStatus } from '@renderer/queries/hosting'
import { useConnectorList } from '@renderer/queries/connectors'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'

const IDLE: UpdateStatus = { state: 'idle' }

/** The open project at a glance, like the prototype: GitHub, live site, the AI, connectors. */
function ProjectItems({ projectId }: { projectId: string }): React.JSX.Element {
  const { status: gh } = useGitHubStatus(projectId)
  const site = useHostingStatus(projectId)?.site
  const connectors = (useConnectorList(projectId) ?? []).filter((c) => c.added)
  const { agents } = useAgentList()
  const agent = defaultAgent(agents)
  const writing = useChat((st) => {
    const last = (st.messages[st.currentChat[projectId]] ?? []).at(-1)
    return last?.role === 'assistant' && last.status === 'working'
  })
  const name = agent?.id === 'codex' ? 'Codex' : 'Claude'
  return (
    <>
      <span className="sb-item" title={gh?.connected ? `On GitHub: ${gh.fullName}` : undefined}>
        <Icon name="github" size={14} />
        {gh?.connected ? gh.fullName : 'Not on GitHub'}
      </span>
      <span className="sb-item" title={site ? site.url : undefined}>
        <Icon name="globe" size={14} />
        {site ? site.url.replace(/^https:\/\//, '') : 'Not live'}
      </span>
      {writing && (
        <span className="sb-item">
          <Icon name="loading" spin size={14} />
          {name} is writing…
        </span>
      )}
      {connectors.length > 0 && (
        <span className="sb-item" title="Connectors in this project">
          <Icon name="plug" size={14} />
          {connectors.map((c) => c.name).join(', ')}
        </span>
      )}
      {agent && !writing && (
        <span className="sb-item">
          <Icon name="pass-filled" className="ok" size={14} />
          {name} ready
        </span>
      )}
    </>
  )
}

/** Forge's own update, when there is one: downloading, ready to restart, or (Linux .deb) to download. */
function UpdateItem(): React.JSX.Element | null {
  // Where Forge's own update is up to; main pushes each change.
  const client = useQueryClient()
  const s =
    useQuery({
      queryKey: ['updates'],
      queryFn: () => unwrap(window.forge.updates.status()),
      staleTime: Infinity
    }).data ?? IDLE
  useEffect(
    () => window.forge.updates.onStatus((next) => client.setQueryData(['updates'], next)),
    [client]
  )
  // Set while answering "Check for Updates" from the palette, then cleared.
  const [asked, setAsked] = useState<string | null>(null)
  useEffect(() => {
    const onAsk = (): void => {
      void window.forge.updates.check().then((r) => {
        setAsked(r.success && r.data ? 'checking' : 'Updates work in the installed Forge app.')
      })
    }
    window.addEventListener('forge:check-updates', onAsk)
    return () => window.removeEventListener('forge:check-updates', onAsk)
  }, [])
  useEffect(() => {
    if (!asked) return
    // An answer stays for a few seconds; a check that never answers (offline) gives up.
    const waiting = asked === 'checking' && (s.state === 'checking' || s.state === 'idle')
    const t = setTimeout(() => setAsked(null), waiting ? 20_000 : 6000)
    return () => clearTimeout(t)
  }, [asked, s.state])
  if (asked && s.state !== 'downloading' && s.state !== 'ready' && s.state !== 'manual')
    return (
      <span className="sb-item">
        {asked !== 'checking' ? (
          asked
        ) : s.state === 'current' ? (
          <>
            <Icon name="check" /> Forge {s.version} is up to date
          </>
        ) : (
          <>
            <Icon name="sync" spin /> Checking for updates…
          </>
        )}
      </span>
    )
  if (s.state === 'downloading')
    return (
      <span className="sb-item" title={`Downloading Forge ${s.version}`}>
        <Icon name="sync" spin /> Updating… {s.percent}%
      </span>
    )
  if (s.state === 'ready')
    return (
      <button
        type="button"
        className="sb-item sb-btn sb-update"
        title={`Forge ${s.version} is ready. Restart to use it; it also installs when you quit.`}
        onClick={() => void window.forge.updates.install()}
      >
        <Icon name="arrow-circle-up" /> Restart to update
      </button>
    )
  if (s.state === 'manual')
    return (
      <a
        className="sb-item sb-btn sb-update"
        href={s.url}
        target="_blank"
        rel="noreferrer"
        title={`Download Forge ${s.version}`}
      >
        <Icon name="arrow-circle-up" /> Forge {s.version} is out
      </a>
    )
  return null
}

export function StatusBar(): React.JSX.Element {
  const { theme, setTheme } = useUi()
  const resolved = useResolvedTheme()
  const page = useUi((st) => st.page)
  const currentId = useProjects((st) => st.currentId)
  const projectId = page === 'project' ? currentId : null
  return (
    <footer className="statusbar">
      <div className="group">
        <span className="sb-item sb-remote">
          <img src={logo} width={14} height={14} alt="" />
          Forge
        </span>
        {projectId && <ProjectItems projectId={projectId} />}
      </div>
      <div className="group">
        <UpdateItem />
        {/* Like the prototype: one click flips Dark Modern / Light Modern. */}
        <button
          type="button"
          className="sb-item sb-btn"
          title={`Theme: ${theme === 'system' ? `match ${OS_NAME}` : resolved === 'dark' ? 'Dark Modern' : 'Light Modern'} (click to switch)`}
          onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
        >
          <Icon name="color-mode" />
        </button>
      </div>
    </footer>
  )
}
