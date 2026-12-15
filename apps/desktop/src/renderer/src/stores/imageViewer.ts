import { create } from 'zustand'

/** One image the viewer can show: where it loads from, its name, and (for project files) its path. */
export interface ViewerImage {
  src: string
  name: string
  projectId: string | null
  path: string | null
}

interface ImageViewerState {
  items: ViewerImage[]
  /** The one showing, or null when the viewer is closed. */
  index: number | null
  show: (items: ViewerImage[], index: number) => void
  close: () => void
  /** Next (+1) or previous (-1), wrapping round. */
  step: (by: number) => void
}

/** Forge's image viewer: the images of one reply (or one image) and which is showing. */
export const useImageViewer = create<ImageViewerState>((set, get) => ({
  items: [],
  index: null,
  show: (items, index) => set({ items, index }),
  close: () => set({ index: null }),
  step: (by) => {
    const { items, index } = get()
    if (index === null || items.length < 2) return
    set({ index: (index + by + items.length) % items.length })
  }
}))
