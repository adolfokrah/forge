// What each project's board is looking at, and the page new frames from the current
// message go to.

/** Where each project's board is looking (its centre), so the AI's new frames land nearby. */
export const looking = new Map<string, { x: number; y: number }>()
export const lookingPage = new Map<string, string>()
export function lookingAt(projectId: string, at: { x: number; y: number }, page?: string): void {
  looking.set(projectId, at)
  if (page) lookingPage.set(projectId, page)
}
/** The page the board is showing (for the AI: "sketch on this page"). */
export function boardPage(projectId: string): string | null {
  return lookingPage.get(projectId) ?? null
}

/** Project id: the page new frames from the current message go to (it matched the Preview). */
export const turnPage = new Map<string, string>()
export function setTurnPage(projectId: string, page: string | null): void {
  if (page) turnPage.set(projectId, page)
  else turnPage.delete(projectId)
}
