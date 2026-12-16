import type { AttachmentInput } from '@shared/models'
import type { Draft } from './types'
import { addFiles, addLink, useDrafts } from './drafts-store'
import { toInputs } from './lib/drafts'

// Older imports reach the drafts' store, logic and helpers through this file.
export type { Draft } from './types'
export {
  useDrafts,
  openFigma,
  addFigma,
  addFiles,
  addLink,
  addElement,
  setMotionPicks,
  addImage
} from './drafts-store'
export { normalizeUrl, describeElement, figmaLabel, toInputs, toSent } from './lib/drafts'
export { dropHandlers } from './lib/drop-handlers'
export { thumbnail } from './thumbnail'

const NO_DRAFTS: Draft[] = []

/** Attachment drafts for one message box ("home" or a project id). */
export function useAttachments(scope: string): {
  drafts: Draft[]
  error: string | null
  addFiles: (files: FileList | File[]) => Promise<void>
  addLink: (raw: string) => boolean
  remove: (id: string) => void
  clear: () => void
  /** Puts attachments back in the box (a queued message being edited), after any already there. */
  restore: (drafts: Draft[]) => void
  toInputs: () => AttachmentInput[]
} {
  const drafts = useDrafts((s) => s.drafts[scope] ?? NO_DRAFTS)
  const error = useDrafts((s) => s.errors[scope] ?? null)
  return {
    drafts,
    error,
    addFiles: (files) => addFiles(scope, files),
    addLink: (raw) => addLink(scope, raw),
    remove: (id) =>
      useDrafts.setState((s) => ({
        drafts: { ...s.drafts, [scope]: (s.drafts[scope] ?? []).filter((d) => d.id !== id) }
      })),
    clear: () =>
      useDrafts.setState((s) => ({
        drafts: { ...s.drafts, [scope]: [] },
        errors: { ...s.errors, [scope]: null }
      })),
    restore: (back) =>
      useDrafts.setState((s) => ({
        drafts: { ...s.drafts, [scope]: [...(s.drafts[scope] ?? []), ...back] }
      })),
    toInputs: () => toInputs(drafts)
  }
}
