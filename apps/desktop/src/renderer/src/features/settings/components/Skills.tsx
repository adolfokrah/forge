import type { Skill } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useSkills } from '../hooks/useSkills'
import { EMPTY } from '../lib/constants'
import { SkillEditor } from './SkillEditor'

/** Skills: reusable know-how saved in the project, listed with edit and delete. */
export function Skills({
  projectId,
  initial
}: {
  projectId: string
  initial: Skill[]
}): React.JSX.Element {
  const { skills, editing, setEditing, save, remove } = useSkills(projectId, initial)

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
              <IconButton title="Delete" onClick={() => void remove(s)}>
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
