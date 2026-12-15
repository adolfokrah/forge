import type { Skill } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useSkillEditor } from '../hooks/useSkillEditor'

/** Adds or changes one skill: its name, when to use it, and its instructions. */
export function SkillEditor({
  skill,
  onCancel,
  onSave
}: {
  skill: Skill
  onCancel: () => void
  onSave: (s: Skill) => Promise<string | null>
}): React.JSX.Element {
  const { isNew, name, setName, description, setDescription, body, setBody, error, slug, submit } =
    useSkillEditor(skill, onSave)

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
        <Button disabled={!slug || !description.trim() || !body.trim()} onClick={submit}>
          Save skill
        </Button>
      </div>
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}
