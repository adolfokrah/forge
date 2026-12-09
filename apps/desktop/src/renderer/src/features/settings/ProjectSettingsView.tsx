import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import type { EnvVar, PermissionLevel, ProjectSettings, Skill } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { COMPUTER } from '../../lib/osWords'

const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/
const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

function Saved({ at }: { at: number | null }): React.JSX.Element | null {
  return at ? (
    <span className="saved-note">
      <Icon name="check" size={12} /> Saved
    </span>
  ) : null
}

/* ---------- Secrets & keys ---------- */

function Secrets({
  projectId,
  initial
}: {
  projectId: string
  initial: EnvVar[]
}): React.JSX.Element {
  const [rows, setRows] = useState<(EnvVar & { id: string; shown: boolean })[]>(() =>
    initial.map((v) => ({ ...v, id: crypto.randomUUID(), shown: false }))
  )
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)

  const update = (id: string, patch: Partial<EnvVar & { shown: boolean }>): void => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)))
    if (!('shown' in patch)) setDirty(true)
  }

  const save = async (): Promise<void> => {
    const vars = rows
      .filter((r) => r.key.trim())
      .map((r) => ({ key: r.key.trim(), value: r.value }))
    const bad = vars.find((v) => !ENV_KEY.test(v.key))
    if (bad) return setError(`"${bad.key}": names can use letters, numbers and _ only.`)
    const res = await window.forge.settings.setEnv(projectId, vars)
    if (!res.success) return setError(res.error.message)
    setError(null)
    setDirty(false)
    setSavedAt(Date.now())
  }

  return (
    <div className="set-section">
      <h3>Secrets &amp; keys</h3>
      <p className="desc">
        API keys and settings your site needs, like a Stripe key. They stay on this {COMPUTER} in
        the project&apos;s <code className="mono">.env.local</code> file and are never saved to
        GitHub. Names starting with <code className="mono">VITE_</code> can be used by the page in
        the browser; keep private keys without it.
      </p>
      <div className="env-table">
        {rows.map((r) => (
          <div key={r.id} className="env-row">
            <input
              className="input mono"
              placeholder="NAME"
              aria-label="Name"
              value={r.key}
              onChange={(e) => update(r.id, { key: e.target.value.replace(/\s/g, '_') })}
            />
            <input
              className="input mono"
              placeholder="value"
              aria-label="Value"
              type={r.shown ? 'text' : 'password'}
              value={r.value}
              onChange={(e) => update(r.id, { value: e.target.value })}
            />
            <IconButton
              title={r.shown ? 'Hide' : 'Show'}
              onClick={() => update(r.id, { shown: !r.shown })}
            >
              <Icon name={r.shown ? 'eye-closed' : 'eye'} />
            </IconButton>
            <IconButton
              title="Remove"
              onClick={() => {
                setRows((x) => x.filter((y) => y.id !== r.id))
                setDirty(true)
              }}
            >
              <Icon name="trash" />
            </IconButton>
          </div>
        ))}
        {!rows.length && (
          <p className="muted" style={{ margin: 0 }}>
            No secrets yet.
          </p>
        )}
      </div>
      <div className="set-actions">
        <Button
          variant="secondary"
          onClick={() => {
            setRows((r) => [...r, { id: crypto.randomUUID(), key: '', value: '', shown: true }])
            setDirty(true)
          }}
        >
          <Icon name="add" size={14} /> Add secret
        </Button>
        <Button disabled={!dirty} onClick={() => void save()}>
          Save
        </Button>
        {!dirty && <Saved at={savedAt} />}
        {dirty && <span className="muted">The preview restarts when you save.</span>}
      </div>
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}

/* ---------- Skills ---------- */

const EMPTY: Skill = { slug: '', name: '', description: '', body: '' }

function SkillEditor({
  skill,
  onCancel,
  onSave
}: {
  skill: Skill
  onCancel: () => void
  onSave: (s: Skill) => Promise<string | null>
}): React.JSX.Element {
  const isNew = !skill.slug
  const [name, setName] = useState(skill.slug || '')
  const [description, setDescription] = useState(skill.description)
  const [body, setBody] = useState(skill.body)
  const [error, setError] = useState<string | null>(null)
  const slug = slugify(name)

  return (
    <div className="skill-editor">
      <label className="field">
        <span>Name</span>
        <input
          className="input"
          value={name}
          disabled={!isNew}
          placeholder="brand-voice"
          onChange={(e) => setName(e.target.value)}
        />
        {isNew && slug && <small className="muted">Saved as {slug}</small>}
      </label>
      <label className="field">
        <span>When to use it</span>
        <input
          className="input"
          value={description}
          placeholder="Use when writing any text on the site, so it matches our brand voice."
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Instructions</span>
        <textarea
          className="input"
          rows={8}
          value={body}
          placeholder={
            'Write in a warm, friendly tone.\nUse short sentences.\nNever use exclamation marks.'
          }
          onChange={(e) => setBody(e.target.value)}
        />
      </label>
      <div className="set-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          disabled={!slug || !description.trim() || !body.trim()}
          onClick={async () =>
            setError(
              await onSave({ slug, name: slug, description: description.trim(), body: body.trim() })
            )
          }
        >
          Save skill
        </Button>
      </div>
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}

function Skills({
  projectId,
  initial
}: {
  projectId: string
  initial: Skill[]
}): React.JSX.Element {
  const [skills, setSkills] = useState(initial)
  const [editing, setEditing] = useState<Skill | null>(null)

  const save = async (s: Skill): Promise<string | null> => {
    const res = await window.forge.settings.saveSkill(projectId, s)
    if (!res.success) return res.error.message
    setSkills(res.data)
    setEditing(null)
    return null
  }

  return (
    <div className="set-section">
      <h3>Skills</h3>
      <p className="desc">
        Reusable know-how the AI uses when it fits, like your brand voice or how your shop works.
        Saved in <code className="mono">.claude/skills</code> inside the project.
      </p>
      <div className="skill-list">
        {skills.map((s) =>
          editing?.slug === s.slug ? (
            <SkillEditor key={s.slug} skill={s} onCancel={() => setEditing(null)} onSave={save} />
          ) : (
            <div key={s.slug} className="skill-card">
              <Icon name="mortar-board" size={16} />
              <div className="skill-text">
                <b>{s.name}</b>
                <small>{s.description}</small>
              </div>
              <IconButton title="Edit" onClick={() => setEditing(s)}>
                <Icon name="edit" />
              </IconButton>
              <IconButton
                title="Delete"
                onClick={async () => {
                  const res = await window.forge.settings.deleteSkill(projectId, s.slug)
                  if (res.success) setSkills(res.data)
                }}
              >
                <Icon name="trash" />
              </IconButton>
            </div>
          )
        )}
        {!skills.length && !editing && (
          <p className="muted" style={{ margin: 0 }}>
            No skills yet.
          </p>
        )}
        {editing && !editing.slug && (
          <SkillEditor skill={editing} onCancel={() => setEditing(null)} onSave={save} />
        )}
      </div>
      {!editing && (
        <div className="set-actions">
          <Button variant="secondary" onClick={() => setEditing(EMPTY)}>
            <Icon name="add" size={14} /> Add skill
          </Button>
        </div>
      )}
    </div>
  )
}

/* ---------- AI notes ---------- */

function Notes({ projectId, initial }: { projectId: string; initial: string }): React.JSX.Element {
  const [notes, setNotes] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  return (
    <div className="set-section">
      <h3>Notes for the AI</h3>
      <p className="desc">
        Things the AI should always keep in mind for this project: who it is for, brand colors,
        words to avoid. Both Claude and GPT models read them.
      </p>
      <textarea
        className="input notes-box"
        rows={8}
        value={notes}
        placeholder={
          'This is the website for Brewline, a coffee subscription.\nBrand colors: espresso brown #2A1B12 and amber #E0A04A.\nThe audience is busy professionals.'
        }
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="set-actions">
        <Button
          disabled={notes === saved}
          onClick={async () => {
            const res = await window.forge.settings.setNotes(projectId, notes)
            if (res.success) {
              setSaved(notes)
              setSavedAt(Date.now())
            }
          }}
        >
          Save notes
        </Button>
        {notes === saved && <Saved at={savedAt} />}
      </div>
    </div>
  )
}

const LEVELS: { id: PermissionLevel; label: string; hint: string; icon: string }[] = [
  {
    id: 'ask',
    label: 'Always ask',
    hint: 'The AI edits project files on its own. Forge shows a card before the AI runs commands, installs packages or opens a web page, and before the preview runs changed start commands, scripts or config files. Code the AI writes still runs in the live preview. Safest.',
    icon: 'shield'
  },
  {
    id: 'auto',
    label: 'Allow routine actions',
    hint: 'A safety check approves everyday actions; you are only asked about risky ones.',
    icon: 'pass'
  },
  {
    id: 'skip',
    label: 'Skip all permissions',
    hint: `The AI never asks and can change anything on this ${COMPUTER}, not only this project. Only for people who know what they are doing.`,
    icon: 'warning'
  }
]

function Permissions({
  projectId,
  initial
}: {
  projectId: string
  initial: PermissionLevel
}): React.JSX.Element {
  const [level, setLevel] = useState(initial)
  const [confirming, setConfirming] = useState(false)
  const save = async (next: PermissionLevel): Promise<void> => {
    const res = await window.forge.settings.setPermissions(projectId, next)
    if (res.success) setLevel(next)
    setConfirming(false)
  }
  return (
    <div className="set-section">
      <h3>Permissions</h3>
      <p className="desc">
        How much the AI asks before it acts. Applies to Claude and GPT models right away.
      </p>
      <div className="perm-options" role="radiogroup" aria-label="Permissions">
        {LEVELS.map((l) => (
          <label
            key={l.id}
            className={cn('radio-card', level === l.id && 'on', l.id === 'skip' && 'danger')}
          >
            <input
              type="radio"
              name="permissions"
              checked={level === l.id}
              onChange={() => (l.id === 'skip' ? setConfirming(true) : void save(l.id))}
            />
            <Icon name={l.icon} className={l.id === 'skip' ? 'warn' : undefined} />
            <span>
              {l.label}
              <small>{l.hint}</small>
            </span>
          </label>
        ))}
      </div>
      {confirming && (
        <div className="callout danger-callout">
          <Icon name="warning" className="warn" />
          <div>
            <strong>Skip all permissions?</strong> The AI will run commands, install things and
            change files anywhere on this {COMPUTER} without asking. A mistake can delete work
            outside this project.
            <div className="set-actions">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep asking
              </Button>
              <Button className="danger" onClick={() => void save('skip')}>
                Skip permissions
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function ProjectSettingsView({ projectId }: { projectId: string }): React.JSX.Element {
  // The editors below start from these values, so they're read fresh each time the view
  // opens rather than from an older copy (no cache kept after it closes).
  const q = useQuery({
    queryKey: ['settings', projectId],
    queryFn: () => unwrap(window.forge.settings.get(projectId)),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false
  })
  const settings: ProjectSettings | null = q.data ?? null
  const error = q.error?.message ?? null

  return (
    <div className="settings-main project-settings">
      {error && <div className="msg-error">{error}</div>}
      {!settings && !error && (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      )}
      {settings && (
        <>
          <Secrets projectId={projectId} initial={settings.env} />
          <Skills projectId={projectId} initial={settings.skills} />
          <Notes projectId={projectId} initial={settings.notes} />
          <Permissions projectId={projectId} initial={settings.permissions} />
        </>
      )}
    </div>
  )
}
