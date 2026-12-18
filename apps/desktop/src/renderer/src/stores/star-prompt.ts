import { create } from 'zustand'

// Whether Forge already asked for a GitHub star (it asks once, ever).

const ASKED = 'forge.starAsked'

function wasAsked(): boolean {
  try {
    return localStorage.getItem(ASKED) === '1'
  } catch {
    return false
  }
}

interface StarPromptState {
  asked: boolean
  /** The person answered (starred or not now): never ask again. */
  markAsked: () => void
}

/** Whether the star card has had its one showing. */
export const useStarPromptStore = create<StarPromptState>((set) => ({
  asked: wasAsked(),
  markAsked: () => {
    try {
      localStorage.setItem(ASKED, '1')
    } catch {
      // Private storage blocked: it stays hidden for this session only.
    }
    set({ asked: true })
  }
}))
