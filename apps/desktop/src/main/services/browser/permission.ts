import { AsyncLocalStorage } from 'async_hooks'
import type { AskUser } from '../agents/ask-user'

// The AI run's own permission cards, for browser tools that need the person's yes
// (typing on a website that isn't their site). A tool call carries its own run's cards (see
// withAsker), so with several chats running the card shows in the chat that asked. Otherwise
// the newest run in the project asks, and the others take over again as it ends.

const askers = new Map<string, AskUser[]>()
const callerAsker = new AsyncLocalStorage<AskUser>()

/** Runs a tool call so that its permission cards go to the run that made it. */
export function withAsker<T>(ask: AskUser | undefined, job: () => T): T {
  return ask ? callerAsker.run(ask, job) : job()
}

/** Lets the browser tools ask the person in this project's chat (while a reply runs). */
export function setAsker(projectId: string, ask: AskUser): () => void {
  askers.set(projectId, [...(askers.get(projectId) ?? []), ask])
  return () => {
    const left = (askers.get(projectId) ?? []).filter((a) => a !== ask)
    if (left.length) askers.set(projectId, left)
    else askers.delete(projectId)
  }
}

/** Asks the person; true only on Allow. No reply running to ask in: no. */
export async function allowed(projectId: string, title: string, detail: string): Promise<boolean> {
  const ask = callerAsker.getStore() ?? askers.get(projectId)?.at(-1)
  if (!ask) return false
  const answer = await ask({ kind: 'permission', title, detail }).answer
  return answer?.kind === 'permission' && answer.decision !== 'deny'
}
