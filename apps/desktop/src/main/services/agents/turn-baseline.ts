// What the project looked like when its first running chat started. With several chats
// working at once, the last one to finish checks the changes of all of them against this,
// so a change one chat made can't slip past "Always ask" because another started later.

/** The project before the first of its running chats: start settings and run inputs. */
export interface TurnBaseline<S> {
  approvedBefore: boolean
  before: S | null
}

const baselines = new Map<string, TurnBaseline<unknown>>()

/** Keeps a chat's starting point, unless an earlier chat in the project already kept one. */
export function keepBaseline<S>(projectId: string, baseline: TurnBaseline<S>): void {
  if (!baselines.has(projectId)) baselines.set(projectId, baseline)
}

/** The earliest starting point (the last chat to finish takes it), or this chat's own. */
export function takeBaseline<S>(projectId: string, own: TurnBaseline<S>): TurnBaseline<S> {
  const kept = baselines.get(projectId) as TurnBaseline<S> | undefined
  baselines.delete(projectId)
  return kept ?? own
}
