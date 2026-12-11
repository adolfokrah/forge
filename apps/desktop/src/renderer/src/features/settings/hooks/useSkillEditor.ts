import { useState } from 'react'
import type { Skill } from '@shared/models'
import { slugify } from '../lib/project-settings'

/** The skill editor's fields; a new skill's name becomes its folder name. */
export function useSkillEditor(
  skill: Skill,
  onSave: (s: Skill) => Promise<string | null>
): {
  isNew: boolean
  name: string
  setName: (name: string) => void
  description: string
  setDescription: (description: string) => void
  body: string
  setBody: (body: string) => void
  error: string | null
  slug: string
  submit: () => Promise<void>
} {
  const isNew = !skill.slug
  const [name, setName] = useState(skill.slug || '')
  const [description, setDescription] = useState(skill.description)
  const [body, setBody] = useState(skill.body)
  const [error, setError] = useState<string | null>(null)
  const slug = slugify(name)

  const submit = async (): Promise<void> =>
    setError(await onSave({ slug, name: slug, description: description.trim(), body: body.trim() }))

  return {
    isNew,
    name,
    setName,
    description,
    setDescription,
    body,
    setBody,
    error,
    slug,
    submit
  }
}
