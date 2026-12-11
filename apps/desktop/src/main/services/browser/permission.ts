import type { AskUser } from '../agents/ask-user'

// The AI run's own permission cards, for browser tools that need the person's yes
// (typing on a website that isn't their site). One per project while a reply runs.

const askers = new Map<string, AskUser>()

/** Lets the browser tools ask the person in this project's chat (while a reply runs). */
export function setAsker(projectId: string, ask: AskUser): () => void {
  askers.set(projectId, ask)
  return () => {
    if (askers.get(projectId) === ask) askers.delete(projectId)
  }
}

/** Asks the person; true only on Allow. No reply running to ask in: no. */
export async function allowed(projectId: string, title: string, detail: string): Promise<boolean> {
  const ask = askers.get(projectId)
  if (!ask) return false
  const answer = await ask({ kind: 'permission', title, detail }).answer
  return answer?.kind === 'permission' && answer.decision !== 'deny'
}
