import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { GitHubOwner, ReviewRequest, SyncResult } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { Popover } from '@renderer/components/ui/Popover'
import { useQuery } from '@tanstack/react-query'
import { useGitHub } from '@renderer/stores/github'
import { unwrap } from '@renderer/lib/query'
import { useProject } from '@renderer/queries/projects'
import {
  refreshGitHubStatus,
  useGitHubAccount,
  useGitHubStatus,
  usePublishToGitHub,
  useSendForReview
} from '@renderer/queries/github'
import { useChat } from '@renderer/stores/chat'
import { useCurrentModel } from '@renderer/queries/models'
import { timeAgo } from '@renderer/lib/format'
import { cn } from '@renderer/lib/cn'
import { useAppSettings } from '@renderer/queries/settings'

const repoName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100) || 'my-site'

/* ---------- Save to GitHub ---------- */

function PublishDialog({
  projectId,
  anchor,
  onClose
}: {
  projectId: string
  anchor: HTMLElement | null
  onClose: () => void
}): React.JSX.Element {
  const project = useProject(projectId)
  const ownersQ = useQuery({
    queryKey: ['github', 'owners'],
    queryFn: () => unwrap(window.forge.github.owners())
  })
  const owners: GitHubOwner[] = ownersQ.data ?? []
  // The person's pick, else the first account or organisation.
  const [picked, setOwner] = useState('')
  const owner = picked || owners[0]?.login || ''
  const [name, setName] = useState(() => repoName(project?.name ?? 'my-site'))
  // Settings > Accounts picks which one comes first.
  const { newReposPrivate } = useAppSettings()
  const [isPrivate, setPrivate] = useState(newReposPrivate)
  const [busy, setBusy] = useState(false)
  const [saveError, setError] = useState<string | null>(null)
  const error = saveError ?? ownersQ.error?.message ?? null

  const publish = usePublishToGitHub(projectId)
  const save = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await publish.mutateAsync({ owner, name, private: isPrivate })
      onClose()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Popover anchor={anchor} onClose={onClose} busy={busy} label="Save to GitHub" width={400}>
      <div className="modal-head">
        <Icon name="github" size={20} />
        <h2 className="h2" id="gh-publish-t">
          Save to GitHub
        </h2>
        <IconButton title="Close" onClick={onClose}>
          <Icon name="close" />
        </IconButton>
      </div>
      <div className="modal-body">
        <p className="muted" style={{ margin: 0 }}>
          Saves a copy of this project to GitHub with all its versions. Handy as a backup or to
          share with a developer.
        </p>
        <div className="field">
          <label htmlFor="gh-name">Name on GitHub</label>
          <div className="field-row">
            <select
              className="input"
              aria-label="Owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
            >
              {owners.map((o) => (
                <option key={o.login} value={o.login}>
                  {o.login}
                  {o.kind === 'org' ? ' (organization)' : ''}
                </option>
              ))}
            </select>
            <input
              id="gh-name"
              className="input"
              value={name}
              onChange={(e) => setName(repoName(e.target.value))}
            />
          </div>
        </div>
        <div className="field">
          <label>Who can see it</label>
          <label className={cn('radio-card', isPrivate && 'on')}>
            <input
              type="radio"
              name="gh-vis"
              checked={isPrivate}
              onChange={() => setPrivate(true)}
            />
            <Icon name="lock" />
            <span>
              Private<small>Only you and people you invite.</small>
            </span>
          </label>
          <label className={cn('radio-card', !isPrivate && 'on')}>
            <input
              type="radio"
              name="gh-vis"
              checked={!isPrivate}
              onChange={() => setPrivate(false)}
            />
            <Icon name="globe" />
            <span>
              Public<small>Anyone on the internet can see the code.</small>
            </span>
          </label>
        </div>
        <div className="callout" style={{ borderLeftColor: 'var(--success)' }}>
          <Icon name="shield" className="ok" />
          <div>
            Secrets &amp; keys and attachments are never uploaded. Forge checks before every upload.
          </div>
        </div>
        {error && <div className="msg-error">{error}</div>}
      </div>
      <div className="modal-foot">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy || !owner || !name} onClick={() => void save()}>
          {busy ? <Icon name="loading" spin size={14} /> : <Icon name="cloud-upload" size={14} />}{' '}
          Save to GitHub
        </Button>
      </div>
    </Popover>
  )
}

/* ---------- conflicts ---------- */

function ConflictDialog({
  projectId,
  files,
  onClose
}: {
  projectId: string
  files: string[]
  onClose: (result?: SyncResult) => void
}): React.JSX.Element {
  const send = useChat((s) => s.send)
  const model = useCurrentModel()
  const [busy, setBusy] = useState<null | 'mine' | 'ai'>(null)
  const [error, setError] = useState<string | null>(null)

  const keepMine = async (): Promise<void> => {
    setBusy('mine')
    const res = await window.forge.github.keepMine(projectId)
    setBusy(null)
    if (res.success) onClose(res.data)
    else setError(res.error.message)
  }

  // The AI edits the conflicted files in chat; when its reply ends, Forge finishes the merge.
  const letAi = async (): Promise<void> => {
    if (!model) return setError('Pick an AI model first.')
    setBusy('ai')
    const start = await window.forge.github.aiMerge(projectId)
    if (!start.success) {
      setBusy(null)
      return setError(start.error.message)
    }
    if (!start.data.prompt) {
      setBusy(null)
      return onClose()
    }
    const off = window.forge.agents.onEvent(async (e) => {
      if (e.projectId !== projectId || e.event.type !== 'done') return
      off()
      const res = await window.forge.github.finishMerge(projectId)
      setBusy(null)
      if (res.success && res.data.ok) onClose(res.data)
      else
        setError(
          res.success
            ? 'Some conflicts are still there. Ask the AI to finish them, then Sync again.'
            : res.error.message
        )
    })
    await send(projectId, start.data.prompt, model.id)
  }

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-conflict-t">
        <div className="modal-head">
          <Icon name="git-merge" size={20} />
          <h2 className="h2" id="gh-conflict-t">
            Changes on both sides
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0 }}>
            Someone changed the same parts on GitHub that changed here. Nothing has been lost; your
            project is exactly as it was.
          </p>
          <div className="adds">
            {files.slice(0, 6).map((f) => (
              <div key={f}>
                <Icon name="file" />
                <span className="mono" style={{ fontSize: 12 }}>
                  {f}
                </span>
              </div>
            ))}
          </div>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" disabled={!!busy} onClick={() => onClose()}>
            Not now
          </Button>
          <Button variant="secondary" disabled={!!busy} onClick={() => void keepMine()}>
            {busy === 'mine' && <Icon name="loading" spin size={14} />} Keep my version
          </Button>
          <Button disabled={!!busy} onClick={() => void letAi()}>
            {busy === 'ai' ? (
              <Icon name="loading" spin size={14} />
            ) : (
              <Icon name="sparkle" size={14} />
            )}{' '}
            Let AI combine both
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---------- send for review ---------- */

function ReviewDialog({
  projectId,
  onClose
}: {
  projectId: string
  onClose: () => void
}): React.JSX.Element {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<ReviewRequest | null>(null)
  const list =
    useQuery({
      queryKey: ['github', 'reviews', projectId, done?.number ?? null],
      queryFn: () => unwrap(window.forge.github.reviews(projectId))
    }).data ?? NO_REVIEWS

  const review = useSendForReview(projectId)
  const sendIt = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      setDone(await review.mutateAsync({ title, note }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-review-t">
        <div className="modal-head">
          <Icon name="git-pull-request" size={20} />
          <h2 className="h2" id="gh-review-t">
            Send for review
          </h2>
          <IconButton title="Close" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          {done ? (
            <div className="callout" style={{ borderLeftColor: 'var(--success)' }}>
              <Icon name="pass-filled" className="ok" />
              <div>
                Sent. Your teammate can review it on GitHub.{' '}
                <a className="link" onClick={() => void window.forge.github.openUrl(done.url)}>
                  Open review #{done.number}
                </a>
              </div>
            </div>
          ) : (
            <>
              <p className="muted" style={{ margin: 0 }}>
                Sends your newest versions to GitHub as a pull request, so a teammate can check them
                before they go live.
              </p>
              <label className="field">
                <span>What changed</span>
                <input
                  className="input"
                  value={title}
                  placeholder="New pricing section"
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Note for the reviewer (optional)</span>
                <textarea
                  className="input"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </>
          )}
          {error && <div className="msg-error">{error}</div>}
          {list.length > 0 && (
            <div className="field">
              <label>Earlier reviews</label>
              <div className="adds">
                {list.slice(0, 5).map((r) => (
                  <div key={r.number}>
                    <Icon
                      name={
                        r.state === 'merged'
                          ? 'git-merge'
                          : r.state === 'open'
                            ? 'git-pull-request'
                            : 'git-pull-request-closed'
                      }
                    />
                    <span>
                      <a className="link" onClick={() => void window.forge.github.openUrl(r.url)}>
                        #{r.number} {r.title}
                      </a>{' '}
                      <span className="muted">
                        · {r.state === 'merged' ? 'accepted' : r.state} · {timeAgo(r.updatedAt)}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            {done ? 'Done' : 'Cancel'}
          </Button>
          {!done && (
            <Button disabled={busy || !title.trim()} onClick={() => void sendIt()}>
              {busy ? (
                <Icon name="loading" spin size={14} />
              ) : (
                <Icon name="git-pull-request" size={14} />
              )}{' '}
              Send for review
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- the control in the project's tab bar ---------- */

const NO_REVIEWS: ReviewRequest[] = []

const changes = (n: number): string => `${n} change${n === 1 ? '' : 's'}`
const updates = (n: number): string => `${n} update${n === 1 ? '' : 's'}`

export function GitHubBar({ projectId }: { projectId: string }): React.JSX.Element {
  const { account } = useGitHubAccount()
  const { status: s } = useGitHubStatus(projectId)
  const startSignIn = useGitHub((st) => st.startSignIn)
  const review = useSendForReview(projectId)
  const refresh = (id: string): Promise<void> => refreshGitHubStatus(id)
  const [dialog, setDialog] = useState<null | 'publish' | 'review'>(null)
  const [conflict, setConflict] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  /** 'menu' = settings; 'choose' = first upload asks where changes go. */
  const [menu, setMenu] = useState<null | 'menu' | 'choose'>(null)
  const ref = useRef<HTMLDivElement>(null)
  const [saveAnchor, setSaveAnchor] = useState<HTMLElement | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  // The tab bar clips overflow, so the menu is drawn over the window, under the button.
  const [anchor, setAnchor] = useState<{ top: number; right: number } | null>(null)
  useEffect(() => {
    if (!menu || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    setAnchor({ top: r.bottom + 4, right: Math.max(8, window.innerWidth - r.right) })
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent): void => {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setMenu(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menu])

  const flash = (t: string): void => {
    setNote(t)
    setTimeout(() => setNote(null), 4000)
  }

  if (!account)
    return (
      <Button variant="secondary" style={{ height: 24 }} onClick={() => void startSignIn()}>
        <Icon name="github" size={14} /> Connect GitHub
      </Button>
    )

  if (!s || !s.connected)
    return (
      <>
        <span ref={setSaveAnchor} className="pub-anchor">
          <Button
            style={{ height: 24 }}
            onClick={() => setDialog(dialog === 'publish' ? null : 'publish')}
          >
            <Icon name="github" size={14} /> Save to GitHub
          </Button>
        </span>
        {dialog === 'publish' && (
          <PublishDialog
            projectId={projectId}
            anchor={saveAnchor}
            onClose={() => setDialog(null)}
          />
        )}
      </>
    )

  const run = async (fn: () => Promise<void>): Promise<void> => {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
      await refresh(projectId)
    }
  }

  /** Gets GitHub's updates; in "straight to main" mode, also uploads ours. */
  const getUpdates = (): Promise<void> =>
    run(async () => {
      const res = await window.forge.github.sync(projectId, s.mode === 'direct')
      if (!res.success) return flash(res.error.message)
      if (!res.data.ok) return setConflict(res.data.files)
      const { pushed, pulled } = res.data
      flash(
        [pulled && `Got ${updates(pulled)}`, pushed && `uploaded ${changes(pushed)}`]
          .filter(Boolean)
          .join(', ') || 'Already up to date'
      )
    })

  const upload = (mode = s.mode): Promise<void> | void => {
    if (mode === 'direct') return getUpdates()
    if (!s.review) return setDialog('review')
    return run(async () => {
      const added = await review
        .mutateAsync({ title: s.review!.title, note: '' })
        .catch((e: Error) => (flash(e.message), null))
      if (added) flash(`Added to review #${added.number}`)
    })
  }

  const choose = async (mode: 'direct' | 'review', thenUpload: boolean): Promise<void> => {
    setMenu(null)
    await window.forge.github.setMode(projectId, mode)
    await refresh(projectId)
    if (thenUpload) await upload(mode)
  }

  // The one thing to do next, in plain words.
  const pending = s.mode === 'review' && s.review ? s.review.pending : s.ahead
  let action: React.JSX.Element
  const primary = !busy && (s.behind > 0 || pending > 0)
  if (busy)
    action = (
      <Button variant="secondary" style={{ height: 24 }} disabled>
        <Icon name="loading" spin size={14} /> Working…
      </Button>
    )
  else if (s.behind > 0)
    action = (
      <Button
        style={{ height: 24 }}
        onClick={() => void getUpdates()}
        title="Bring in changes made on GitHub"
      >
        <Icon name="cloud-download" size={14} /> Get {updates(s.behind)}
      </Button>
    )
  else if (pending > 0)
    action = (
      <Button
        style={{ height: 24 }}
        onClick={() => (s.modeChosen ? void upload() : setMenu('choose'))}
        title={
          s.mode === 'direct' ? `Upload to ${s.branch} on GitHub` : 'Send for review on GitHub'
        }
      >
        <Icon name={s.mode === 'review' ? 'git-pull-request' : 'cloud-upload'} size={14} />
        {s.mode === 'review'
          ? s.review
            ? `Add ${changes(pending)} to review #${s.review.number}`
            : `Send ${changes(pending)} for review`
          : `Upload ${changes(pending)}`}
      </Button>
    )
  else if (s.review)
    action = (
      <Button
        variant="secondary"
        style={{ height: 24 }}
        onClick={() => void window.forge.github.openUrl(s.review!.url)}
        title="Waiting for a teammate to approve it on GitHub"
      >
        <Icon name="git-pull-request" size={14} /> In review #{s.review.number}
      </Button>
    )
  else
    action = (
      <span className="gh-saved" title={`Everything is on GitHub (${s.branch})`}>
        <Icon name="pass-filled" className="ok" size={14} /> Saved on GitHub
      </span>
    )

  const whereTo = (thenUpload: boolean): React.JSX.Element => (
    <>
      <div className="menu-label">Where should changes go?</div>
      <button
        type="button"
        className="menu-row"
        disabled={s.requiresReview}
        onClick={() => void choose('direct', thenUpload)}
      >
        <Icon name={s.mode === 'direct' && s.modeChosen ? 'check' : 'blank'} size={14} />
        <span className="menu-text">
          Straight to {s.branch}
          <small>
            {s.requiresReview
              ? `GitHub only accepts reviewed changes on ${s.branch}.`
              : 'Changes are on GitHub right away.'}
          </small>
        </span>
      </button>
      <button type="button" className="menu-row" onClick={() => void choose('review', thenUpload)}>
        <Icon name={s.mode === 'review' && s.modeChosen ? 'check' : 'blank'} size={14} />
        <span className="menu-text">
          Through a review
          <small>Opens a pull request. A teammate approves it before it reaches {s.branch}.</small>
        </span>
      </button>
    </>
  )

  const menuBody = (
    <>
      {whereTo(false)}
      <div className="menu-sep" />
      <label className="menu-row">
        <span className="toggle">
          <input
            type="checkbox"
            checked={s.autoBackup}
            onChange={async (e) => {
              await window.forge.github.setAuto(projectId, e.target.checked)
              await refresh(projectId)
            }}
          />
          <span />
        </span>
        <span className="menu-text">
          Upload automatically
          <small>
            {s.mode === 'direct'
              ? `Every change goes to ${s.branch} as soon as it's made.`
              : 'Every change is added to the open review.'}
          </small>
        </span>
      </label>
      <button type="button" className="menu-row" onClick={() => (setMenu(null), void getUpdates())}>
        <Icon name="sync" size={14} />
        <span className="menu-text">
          Check GitHub now<small>Bring in changes made on GitHub.</small>
        </span>
      </button>
      <button
        type="button"
        className="menu-row"
        onClick={() => (setMenu(null), setDialog('review'))}
      >
        <Icon name="git-pull-request" size={14} />
        <span className="menu-text">
          Reviews…<small>Start a new review or see earlier ones.</small>
        </span>
      </button>
    </>
  )

  return (
    <div className="gh-bar model-picker" ref={ref}>
      {note && <span className="gh-note">{note}</span>}
      <a
        className="gh-repo"
        title={`Open ${s.fullName} on GitHub`}
        onClick={() => void window.forge.github.openUrl(s.url)}
      >
        <Icon name="github" size={14} />
        {s.fullName}
      </a>
      {primary ? (
        // A blue action and its options read as one button, split by a thin line.
        <span className="split-btn">
          {action}
          <Button
            style={{ height: 24 }}
            title="GitHub options"
            aria-label="GitHub options"
            aria-expanded={menu === 'menu'}
            onClick={() => setMenu((m) => (m ? null : 'menu'))}
          >
            <Icon name="chevron-down" size={12} />
          </Button>
        </span>
      ) : (
        <>
          {action}
          <IconButton
            title="GitHub options"
            aria-expanded={menu === 'menu'}
            onClick={() => setMenu((m) => (m ? null : 'menu'))}
          >
            <Icon name="chevron-down" />
          </IconButton>
        </>
      )}
      {menu &&
        anchor &&
        createPortal(
          <div
            ref={menuRef}
            className="menu gh-menu"
            style={{ position: 'fixed', top: anchor.top, right: anchor.right, left: 'auto' }}
          >
            {menu === 'choose' ? whereTo(true) : menuBody}
          </div>,
          document.body
        )}
      {dialog === 'review' && (
        <ReviewDialog
          projectId={projectId}
          onClose={() => {
            setDialog(null)
            void refresh(projectId)
          }}
        />
      )}
      {conflict && (
        <ConflictDialog
          projectId={projectId}
          files={conflict}
          onClose={(r) => {
            setConflict(null)
            if (r?.ok) flash('Synced')
            void refresh(projectId)
          }}
        />
      )}
    </div>
  )
}
