import type { Skill } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@renderer/components/ui/empty'
import { ADD_ROW } from '../../lib/classes'
import { useSkills } from '../../hooks/useSkills'
import { PageHeader } from '../layout/PageHeader'
import { SkillEditor } from './SkillEditor'
import { SkillListItem } from './SkillListItem'
import { Plus } from 'lucide-react'

/** Skills: the project's step-by-step instructions, listed beside the one being edited. */
export function SkillsPage({
  projectId,
  initial
}: {
  projectId: string
  initial: Skill[]
}): React.JSX.Element {
  const { skills, selected, select, startNew, save, remove } = useSkills(projectId, initial)
  return (
    <>
      <PageHeader title="Skills">
        Step-by-step instructions the AI follows for this project. Saved in .claude/skills.
      </PageHeader>
      <div className="grid grid-cols-[200px_1fr] items-start gap-[14px]">
        <div>
          {skills.map((s) => (
            <SkillListItem
              key={s.slug}
              skill={s}
              selected={selected?.slug === s.slug}
              onSelect={() => select(s)}
            />
          ))}
          <Button variant="outline" className={`${ADD_ROW} mt-[6px]`} onClick={startNew}>
            <Plus className="size-[14px]" strokeWidth={1.8} /> New skill
          </Button>
        </div>
        {selected ? (
          <SkillEditor
            key={selected.slug || 'new'}
            skill={selected}
            onSave={save}
            onDelete={remove}
          />
        ) : (
          <Empty className="rounded-[12px] border border-dashed border-line p-8">
            <EmptyHeader>
              <EmptyTitle className="text-[14px] font-medium">No skills yet</EmptyTitle>
              <EmptyDescription className="text-[13px] text-text-faint">
                Add one for anything the AI should do the same way each time, like your brand voice.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </>
  )
}
