import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { TerminalSession } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

// Forge's own terminals (main/services/terminal): a project's list, and talking to one.

const terminalsKey = (projectId: string): readonly string[] => ['terminals', projectId]

/** The project's terminals, oldest first. Refreshed when one opens, closes or ends. */
export function useTerminals(projectId: string): TerminalSession[] | null {
  const client = useQueryClient()
  useEffect(
    () =>
      window.forge.terminal.onSessions((p) => {
        if (p.projectId === projectId)
          void client.invalidateQueries({ queryKey: terminalsKey(projectId) })
      }),
    [client, projectId]
  )
  return (
    useQuery({
      queryKey: terminalsKey(projectId),
      queryFn: () => unwrap(window.forge.terminal.list(projectId))
    }).data ?? null
  )
}

/** Opens a new terminal in the project's folder. */
export function createTerminal(projectId: string): Promise<TerminalSession> {
  return unwrap(window.forge.terminal.create(projectId))
}

/** Closes a terminal, stopping what runs in it. */
export function closeTerminal(id: string): Promise<null> {
  return unwrap(window.forge.terminal.close(id))
}

/** What the terminal has shown so far, to draw it again. */
export function terminalOutput(id: string): Promise<string> {
  return unwrap(window.forge.terminal.output(id))
}

/** Typing in a terminal. */
export function writeTerminal(id: string, data: string): void {
  void window.forge.terminal.write(id, data)
}

/** The terminal's size in characters, after its pane changed size. */
export function resizeTerminal(id: string, cols: number, rows: number): void {
  void window.forge.terminal.resize(id, cols, rows)
}

/** Output from one terminal, as it comes. Returns the unsubscribe function. */
export function onTerminalData(id: string, cb: (data: string) => void): () => void {
  return window.forge.terminal.onData((p) => {
    if (p.id === id) cb(p.data)
  })
}

/** An AI's sign-in started in Forge's own terminal. Returns the unsubscribe function. */
export function onSignInTerminal(cb: (session: TerminalSession) => void): () => void {
  return window.forge.terminal.onSignIn((p) => cb(p.session))
}
