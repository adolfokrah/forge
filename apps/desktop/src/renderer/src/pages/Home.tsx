import { useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { ModelPicker } from '@renderer/components/ModelPicker'
import { useProjects } from '@renderer/stores/projects'
import {
  rememberProject,
  useCreateProject,
  useOpenFolder,
  useProjectList
} from '@renderer/queries/projects'
import { useGitHubAccount } from '@renderer/queries/github'
import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { timeAgo } from '@renderer/lib/format'
import { OpenFromGitHub } from '@renderer/features/github/OpenFromGitHub'
import { ProjectMenu, RenameInput } from '@renderer/features/projects/ProjectMenu'
import { useGitHub } from '@renderer/stores/github'
import { setUpProject } from '@renderer/features/github/setUpProject'
import { LimitNotice } from '@renderer/features/chat/LimitNotice'
import { useBlocked } from '@renderer/queries/usage'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers, toSent, useAttachments } from '@renderer/features/attachments/useAttachments'
import { COMPUTER } from '../lib/osWords'

// Each starter fills the box with an example the user can edit before sending.
const STARTERS: [icon: string, label: string, prompt: string][] = [
  [
    'package',
    'Online store',
    'An online store for my handmade candles, with a product grid, product pages and a cart.'
  ],
  [
    'list-unordered',
    'Food ordering',
    'A food ordering site for my restaurant, with a menu by category and an order basket.'
  ],
  [
    'globe',
    'Landing page',
    'A landing page for my new app, with a hero, three features, pricing and a signup form.'
  ],
  [
    'dashboard',
    'Dashboard',
    'A dashboard that shows sales, orders and visitors for this month with simple charts.'
  ],
  ['book', 'Blog', 'A personal blog with a home page listing posts and a clean reading page.'],
  [
    'account',
    'Portfolio',
    'A portfolio site for a photographer, with a gallery, an about page and a contact form.'
  ]
]

export function Home(): React.JSX.Element {
  const [prompt, setPrompt] = useState('')
  const [githubOpen, setGithubOpen] = useState(false)
  const [renaming, setRenaming] = useState<string | null>(null)
  const { account } = useGitHubAccount()
  const startSignIn = useGitHub((s) => s.startSignIn)
  const att = useAttachments('home')
  const { projects } = useProjectList()
  const open = useProjects((s) => s.open)
  const create = useCreateProject()
  const openFolder = useOpenFolder()
  const busy = create.isPending
  const error = (create.error ?? openFolder.error)?.message ?? null
  const model = useCurrentModel()
  const blocked = useBlocked(model)
  const send = useChat((s) => s.send)
  const go = useUi((s) => s.go)

  const start = async (): Promise<void> => {
    const text = prompt.trim()
    if (!text || !model || busy || blocked) return
    openFolder.reset()
    const project = await create.mutateAsync(text).catch(() => null)
    if (!project) return
    const inputs = att.toInputs()
    const shown = toSent(att.drafts)
    att.clear()
    setPrompt('')
    go('project')
    void send(project.id, text, model.id, { inputs, shown })
  }

  const openProject = (id: string): void => {
    open(id)
    go('project')
  }

  return (
    <div className="center-page" style={{ paddingTop: 72 }}>
      {githubOpen && (
        <OpenFromGitHub
          onClose={() => setGithubOpen(false)}
          onOpened={(p) => {
            setGithubOpen(false)
            rememberProject(p)
            open(p.id)
            go('project')
            if (model) void setUpProject(p.id, model.id)
          }}
        />
      )}
      <div className="home">
        <div>
          <h1 className="h1">What do you want to build?</h1>
          <p className="lede">
            Describe it in your own words. Forge builds it and you watch it come together.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="prompt-box" {...dropHandlers((f) => void att.addFiles(f))}>
            <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
            <textarea
              rows={3}
              autoFocus
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void start()
              }}
              placeholder="A landing page for a coffee subscription called Brewline, with pricing and an FAQ…"
            />
            <div className="prompt-toolbar">
              <AttachButton
                scope={'home'}
                onFiles={(f) => void att.addFiles(f)}
                onLink={att.addLink}
              />
              <span className="spacer" />
              <ModelPicker />
              <button
                type="button"
                className="send-btn"
                title="Start building (⌘↵)"
                disabled={!prompt.trim() || !model || busy || blocked}
                onClick={() => void start()}
              >
                <Icon name={busy ? 'loading' : 'arrow-up'} spin={busy} />
              </button>
            </div>
          </div>
          <div className="templates">
            {STARTERS.map(([icon, label, example]) => (
              <button key={label} type="button" className="chip" onClick={() => setPrompt(example)}>
                <Icon name={icon} size={14} /> {label}
              </button>
            ))}
          </div>
          <LimitNotice model={model} />
          {error && <span className="home-error">{error}</span>}
        </div>

        <div>
          <div>
            <div className="list-head">
              <span className="section-label">Recent</span>
              <span style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                <a
                  className="link"
                  onClick={() => (account ? setGithubOpen(true) : void startSignIn())}
                >
                  <Icon name="github" size={12} /> Open from GitHub
                </a>
                <a
                  className="link"
                  onClick={async () => {
                    create.reset()
                    const p = await openFolder.mutateAsync().catch(() => null)
                    if (p) go('project')
                  }}
                >
                  Open from this {COMPUTER}…
                </a>
              </span>
            </div>
            {projects.length ? (
              projects.slice(0, 8).map((p) => (
                <div
                  key={p.id}
                  className="recent-row"
                  onClick={() => renaming !== p.id && openProject(p.id)}
                >
                  <Icon name="folder" className="fi-folder" />
                  <div style={{ minWidth: 0 }}>
                    {renaming === p.id ? (
                      <RenameInput project={p} onDone={() => setRenaming(null)} />
                    ) : (
                      p.name
                    )}
                  </div>
                  <span className="when">{timeAgo(p.updatedAt)}</span>
                  <ProjectMenu
                    project={p}
                    className="row-menu"
                    onRename={() => setRenaming(p.id)}
                  />
                </div>
              ))
            ) : (
              <p className="muted" style={{ fontSize: 12, margin: '8px 0 0' }}>
                No projects yet. Describe what you want above to start your first one.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
