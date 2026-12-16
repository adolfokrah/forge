import { create } from 'zustand'
import type { AttachmentInput } from '@shared/models'
import type { MessageOptions } from '@shared/ipc-types'
import type { SentAttachment } from './chat'
import type { Draft } from '@renderer/features/attachments/types'

/** A message written while Forge was still working, waiting its turn. */
export interface Queued {
  id: string
  text: string
  modelId: string
  attachments: { inputs: AttachmentInput[]; shown: SentAttachment[] }
  /** The attachments as they were in the chat box, so Edit can put them back. */
  drafts: Draft[]
  options: MessageOptions
}

interface QueueState {
  /** Waiting messages per project, oldest first. */
  items: Record<string, Queued[]>
  add: (projectId: string, q: Omit<Queued, 'id'>) => void
  remove: (projectId: string, id: string) => void
  /** Takes the oldest message off the queue. */
  shift: (projectId: string) => Queued | undefined
  /** Empties the project's queue. */
  clear: (projectId: string) => void
}

/** Messages waiting for Forge to finish its current reply, per project. */
export const useQueue = create<QueueState>()((set, get) => ({
  items: {},
  add: (projectId, q) =>
    set((s) => ({
      items: {
        ...s.items,
        [projectId]: [...(s.items[projectId] ?? []), { ...q, id: crypto.randomUUID() }]
      }
    })),
  remove: (projectId, id) =>
    set((s) => ({
      items: { ...s.items, [projectId]: (s.items[projectId] ?? []).filter((q) => q.id !== id) }
    })),
  shift: (projectId) => {
    const [first, ...rest] = get().items[projectId] ?? []
    if (first) set((s) => ({ items: { ...s.items, [projectId]: rest } }))
    return first
  },
  clear: (projectId) => set((s) => ({ items: { ...s.items, [projectId]: [] } }))
}))
