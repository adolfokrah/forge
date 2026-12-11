import { useUi } from '@renderer/stores/ui'

/** Puts text in the chat box, so changes to the data go through the chat. */
export function useAskForge(): { setDraft: (text: string) => void } {
  const setDraft = useUi((s) => s.setDraft)
  return { setDraft }
}
