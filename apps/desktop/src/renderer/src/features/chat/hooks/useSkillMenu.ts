import { useState } from 'react'
import type { SlashCommandInfo } from '@shared/models'
import { useCommands } from '@renderer/queries/agents'
import { useUi } from '@renderer/stores/ui'
import { matchCommands, slashQuery } from '../lib/slash-commands'

/** The "/" menu over the chat box: matching commands, the highlighted row, picking one. */
export function useSkillMenu({
  projectId,
  modelId,
  text,
  setText
}: {
  projectId: string
  modelId: string | null
  text: string
  setText: (text: string) => void
}): {
  reloadSkills: () => void
  openSettings: (section?: string) => void
  query: string | null
  skillItems: SlashCommandInfo[]
  skillIndex: number
  setSkillIndex: React.Dispatch<React.SetStateAction<number>>
  pickSkill: (name: string) => void
} {
  // "/" opens every skill and command the picked AI can run.
  const { commands, reload: reloadSkills } = useCommands(projectId, modelId)
  const openSettings = useUi((s) => s.openSettings)
  const query = slashQuery(text)
  const skillItems = query === null ? [] : matchCommands(commands, query)
  const [skillIndex, setSkillIndex] = useState(0)
  const pickSkill = (name: string): void => {
    setText(`/${name} `)
    setSkillIndex(0)
  }
  return { reloadSkills, openSettings, query, skillItems, skillIndex, setSkillIndex, pickSkill }
}
