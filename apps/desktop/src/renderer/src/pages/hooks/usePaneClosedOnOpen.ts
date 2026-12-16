import { useEffect } from 'react'
import { useUi } from '@renderer/stores/ui'

/**
 * A project opens with the chat alone: the pane (its tabs) stays closed until the person
 * opens it, or opens a tab from a card in the chat.
 */
export function usePaneClosedOnOpen(projectId: string): void {
  useEffect(() => {
    useUi.getState().setPaneHidden(true)
  }, [projectId])
}
