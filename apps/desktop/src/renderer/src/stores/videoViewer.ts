import { create } from 'zustand'

interface VideoViewerState {
  /** The video showing large, or null when the viewer is closed. */
  src: string | null
  /** Where it was in the chat, so it carries on from there. */
  startAt: number
  show: (src: string, startAt: number) => void
  close: () => void
}

/** Forge's video viewer: one video from the chat, played large in a dialog. */
export const useVideoViewer = create<VideoViewerState>((set) => ({
  src: null,
  startAt: 0,
  show: (src, startAt) => set({ src, startAt }),
  close: () => set({ src: null })
}))
