import type { Skill } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Card } from '@renderer/components/ui/card'
import { Field, FieldDescription, FieldLabel } from '@renderer/components/ui/field'
import { Input } from '@renderer/components/ui/input'
import { Textarea } from '@renderer/components/ui/textarea'
import { FIELD_INPUT } from '../../lib/classes'
import { useSkillEditor } from '../../hooks/useSkillEditor'

const LABEL = 'mt-[10px] mb-[6px] text-[11.5px] leading-[1.6] font-normal text-text-muted'

/** One skill, always open beside the list: its name, when to use it, and its instructions. */
export function SkillEditor({
  skill,
  onSave,
  onDelete
}: {
  skill: Skill
  onSave: (s: Skill) => Promise<string | null>
  onDelete: (s: Skill) => Promise<void>
}): React.JSX.Element {
  const { isNew, name, setName, description, setDescription, body, setBody, error, slug, submit } =
    useSkillEditor(skill, onSave)

  return (
    <Card className="gap-0 rounded-[12px] border-line bg-ink-2 p-4 shadow-none">
      <Field className="gap-0">
        <FieldLabel htmlFor="skill-name" className={`${LABEL} mt-0`}>
          Name
        </FieldLabel>
        <Input
          id="skill-name"
          className={FIELD_INPUT}
          value={name}
          disabled={!isNew}
          placeholder="brand-voice"
          onChange={(e) => setName(e.target.value)}
        />
        {isNew && slug && (
          <FieldDescription className="mt-1 text-[11.5px] text-text-faint">
            Saved as {slug}
          </FieldDescription>
        )}
      </Field>
      <Field className="gap-0">
        <FieldLabel htmlFor="skill-when" className={LABEL}>
          When to use it
        </FieldLabel>
        <Input
          id="skill-when"
          className={FIELD_INPUT}
          value={description}
          placeholder="Writing any text on the site: headings, buttons, emails"
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>
      <Field className="gap-0">
        <FieldLabel htmlFor="skill-body" className={LABEL}>
          Instructions
        </FieldLabel>
        <Textarea
          id="skill-body"
          className="min-h-[120px] rounded-[8px] border-line bg-ink p-3 font-mono text-[12px] leading-[1.7] text-paper shadow-none placeholder:text-text-faint md:text-[12px] dark:bg-ink"
          value={body}
          placeholder={
            'Write in a warm, friendly tone.\nUse short sentences.\nNever use exclamation marks.'
          }
          onChange={(e) => setBody(e.target.value)}
        />
      </Field>
      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      <div className="mt-3 flex items-center justify-end gap-2">
        {!isNew && (
          <Button
            variant="ghost"
            size="sm"
            className="text-text-faint"
            onClick={() => void onDelete(skill)}
          >
            Delete
          </Button>
        )}
        <Button
          size="sm"
          className="px-[14px] text-[13px] font-medium"
          disabled={!slug || !description.trim() || !body.trim()}
          onClick={() => void submit()}
        >
          Save
        </Button>
      </div>
    </Card>
  )
}
