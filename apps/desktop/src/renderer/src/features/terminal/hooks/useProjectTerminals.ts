import { useState } from 'react'
import type { TerminalSession } from '@shared/models'
import { closeTerminal, createTerminal, useTerminals } from '@renderer/queries/terminal'
import { useTerminalsStore } from '@renderer/stores/terminals'
import type { Tab } from '@renderer/pages/lib/project-tabs'
import { neighbourOf, shownTerminal } from '../lib/sessions'

/**
 * A project's terminals, each a tab in the pane's row: the one showing, opening a new one
 * (in the project's folder), picking one, and closing one (its neighbour shows instead).
 */
export function useProjectTerminals(
  projectId: string,
  tab: Tab,
  show: (t: Tab) => void
): {
  sessions: TerminalSession[]
  /** The terminal the Terminal view shows. */
  shown: string | null
  error: string | null
  openNew: () => void
  pick: (id: string) => void
  close: (id: string) => void
} {
  const sessions = useTerminals(projectId) ?? []
  const picked = useTerminalsStore((s) => s.active[projectId])
  const setActive = useTerminalsStore((s) => s.setActive)
  const [error, setError] = useState<string | null>(null)
  const shown = shownTerminal(sessions, picked)

  const pick = (id: string): void => {
    setActive(projectId, id)
    show('terminal')
  }
  return {
    sessions,
    shown,
    error,
    openNew: () => {
      setError(null)
      createTerminal(projectId)
        .then((s) => pick(s.id))
        .catch((e: Error) => setError(e.message))
    },
    pick,
    close: (id) => {
      const next = neighbourOf(sessions, id)
      if (id === shown && tab === 'terminal') {
        if (next) setActive(projectId, next)
        else show('preview')
      }
      void closeTerminal(id)
    }
  }
}
