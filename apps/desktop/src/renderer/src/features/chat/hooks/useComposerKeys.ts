import type { SlashCommandInfo } from '@shared/models'

/** The chat box's keys: the "/" menu's arrows, Enter/Tab and Escape, then Enter to send. */
export function useComposerKeys({
  query,
  skillItems,
  skillIndex,
  setSkillIndex,
  pickSkill,
  setText,
  submit
}: {
  query: string | null
  skillItems: SlashCommandInfo[]
  skillIndex: number
  setSkillIndex: React.Dispatch<React.SetStateAction<number>>
  pickSkill: (name: string) => void
  setText: (text: string) => void
  submit: () => void
}): { onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void } {
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    // While the skills list is open, arrows move and Enter/Tab picks.
    if (query !== null && skillItems.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = skillItems.length
        setSkillIndex((i) => (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
        return
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        pickSkill(skillItems[Math.min(skillIndex, skillItems.length - 1)].name)
        return
      }
    }
    if (e.key === 'Escape' && query !== null) {
      setText('')
      return
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }
  return { onKeyDown }
}
