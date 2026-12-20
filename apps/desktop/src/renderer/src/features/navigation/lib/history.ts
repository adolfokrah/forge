import type { Page } from '@renderer/stores/ui'

/** One place in the app: a page, the project when it is a project's page, the Settings page. */
export interface Place {
  page: Page
  projectId: string | null
  /** The project's full page (Connectors, Neon) in place of the chat and panel. */
  projectPage: 'connectors' | 'neon' | null
  /** The Settings page shown (the one asked for, or picked last). */
  settingsPage: string | null
  /**
   * Where Settings goes back to. With 'project', Settings shows that project's own settings, so
   * the project is kept in `projectId` too.
   */
  returnTo: Page | null
}

/** The places visited, oldest first, and where in them the person is. */
export interface History {
  stack: Place[]
  index: number
}

/** The most places kept: older ones fall off the start. */
export const HISTORY_LIMIT = 50

export const EMPTY_HISTORY: History = { stack: [], index: -1 }

export function samePlace(a: Place | undefined, b: Place | undefined): boolean {
  return (
    !!a &&
    !!b &&
    a.page === b.page &&
    a.projectId === b.projectId &&
    a.projectPage === b.projectPage &&
    a.settingsPage === b.settingsPage &&
    a.returnTo === b.returnTo
  )
}

/** A new place after the current one; places that were ahead (after going back) are dropped. */
export function visit(h: History, place: Place): History {
  if (samePlace(h.stack[h.index], place)) return h
  const stack = [...h.stack.slice(0, h.index + 1), place].slice(-HISTORY_LIMIT)
  return { stack, index: stack.length - 1 }
}

/**
 * One step back or forward, skipping places that are gone (a removed project). Null when
 * there is nowhere to go.
 */
export function step(
  h: History,
  by: -1 | 1,
  exists: (place: Place) => boolean
): { history: History; place: Place } | null {
  for (let i = h.index + by; i >= 0 && i < h.stack.length; i += by) {
    if (exists(h.stack[i])) return { history: { ...h, index: i }, place: h.stack[i] }
  }
  return null
}

/** Whether there is somewhere to go. */
export function canStep(h: History, by: -1 | 1, exists: (place: Place) => boolean): boolean {
  return step(h, by, exists) !== null
}
