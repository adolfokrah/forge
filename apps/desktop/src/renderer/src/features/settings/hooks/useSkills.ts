import { useState } from 'react'
import type { Skill } from '@shared/models'
import { deleteProjectSkill, saveProjectSkill } from '@renderer/queries/settings'

/** The project's skills: the list, which one is being edited, and saving or deleting. */
export function useSkills(
  projectId: string,
  initial: Skill[]
): {
  skills: Skill[]
  editing: Skill | null
  setEditing: (skill: Skill | null) => void
  save: (s: Skill) => Promise<string | null>
  remove: (s: Skill) => Promise<void>
} {
  const [skills, setSkills] = useState(initial)
  const [editing, setEditing] = useState<Skill | null>(null)

  const save = async (s: Skill): Promise<string | null> => {
    const res = await saveProjectSkill(projectId, s)
    if (!res.success) return res.error.message
    setSkills(res.data)
    setEditing(null)
    return null
  }

  const remove = async (s: Skill): Promise<void> => {
    const res = await deleteProjectSkill(projectId, s.slug)
    if (res.success) setSkills(res.data)
  }

  return { skills, editing, setEditing, save, remove }
}
