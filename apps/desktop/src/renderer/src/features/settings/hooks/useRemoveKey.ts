import { useSetup } from '@renderer/stores/setup'

/** Removes an API key added in Forge (Codex: signs out). */
export function useRemoveKey(): {
  setApiKey: (agent: 'claude' | 'codex', key: string | null) => Promise<string | null>
} {
  const { setApiKey } = useSetup()
  return { setApiKey }
}
