import { useState } from 'react'
import type { Skill } from '@shared/models'
import { deleteProjectSkill, saveProjectSkill } from '@renderer/queries/settings'
import { EMPTY } from '../lib/constants'

/** The project's skills: the list, the one open in the editor, and saving or deleting. */
export function useSkills(
  projectId: string,
  initial: Skill[]
): {
  skills: Skill[]
  selected: Skill | null
  select: (skill: Skill) => void
  startNew: () => void
  save: (s: Skill) => Promise<string | null>
  remove: (s: Skill) => Promise<void>
} {
  const [skills, setSkills] = useState(initial)
  const [selected, setSelected] = useState<Skill | null>(initial[0] ?? null)

  const save = async (s: Skill): Promise<string | null> => {
    const res = await saveProjectSkill(projectId, s)
    if (!res.success) return res.error.message
    setSkills(res.data)
    setSelected(res.data.find((x) => x.slug === s.slug) ?? null)
    return null
  }

  const remove = async (s: Skill): Promise<void> => {
    const res = await deleteProjectSkill(projectId, s.slug)
    if (!res.success) return
    setSkills(res.data)
    setSelected(res.data[0] ?? null)
  }

  return { skills, selected, select: setSelected, startNew: () => setSelected(EMPTY), save, remove }
}
