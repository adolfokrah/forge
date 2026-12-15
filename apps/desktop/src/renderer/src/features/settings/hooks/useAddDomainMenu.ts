import { useRef } from 'react'

/** "Add a domain": the site picked opens its domain dialog beside the button. */
export function useAddDomainMenu(onPick: (projectId: string, anchor: HTMLElement) => void): {
  trigger: React.RefObject<HTMLButtonElement | null>
  pick: (projectId: string) => void
} {
  const trigger = useRef<HTMLButtonElement>(null)
  const pick = (projectId: string): void => {
    if (trigger.current) onPick(projectId, trigger.current)
  }
  return { trigger, pick }
}
