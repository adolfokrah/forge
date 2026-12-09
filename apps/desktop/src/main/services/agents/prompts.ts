import { randomUUID } from 'crypto'
import type { AgentPrompt, PromptAnswer } from '@shared/models'

// Questions, permission requests and plans the AI is waiting on. The runner
// shows them in chat as cards; the person's answer comes back over IPC.

type Pending = {
  projectId: string
  kind: AgentPrompt['kind']
  resolve: (a: PromptAnswer | null) => void
}
const pending = new Map<string, Pending>()

/** Distributes Omit over the union so each prompt kind keeps its own fields. */
export type NewPrompt = AgentPrompt extends infer P
  ? P extends AgentPrompt
    ? Omit<P, 'id'>
    : never
  : never

/**
 * Shows a prompt and waits for the answer. Resolves null when the run is
 * stopped first. `show` emits the prompt into the chat.
 */
export function ask(
  projectId: string,
  prompt: NewPrompt,
  show: (p: AgentPrompt) => void
): { id: string; answer: Promise<PromptAnswer | null> } {
  const id = randomUUID()
  const answer = new Promise<PromptAnswer | null>((resolve) =>
    pending.set(id, { projectId, kind: prompt.kind, resolve })
  )
  show({ ...prompt, id } as AgentPrompt)
  return { id, answer }
}

export function respond(projectId: string, id: string, answer: PromptAnswer): boolean {
  const p = pending.get(id)
  if (!p || p.projectId !== projectId) return false
  pending.delete(id)
  p.resolve(answer)
  return true
}

/** The AI withdrew a prompt, or the run stopped. */
export function withdraw(id: string): void {
  const p = pending.get(id)
  if (!p) return
  pending.delete(id)
  p.resolve(null)
}

/** Approves every permission card waiting in a project (permissions were just turned off). */
export function approveWaiting(projectId: string): void {
  for (const [id, p] of pending)
    if (p.projectId === projectId && p.kind === 'permission') {
      pending.delete(id)
      p.resolve({ kind: 'permission', decision: 'allow' })
    }
}

export function withdrawAll(projectId: string): void {
  for (const [id, p] of pending) if (p.projectId === projectId) withdraw(id)
}
