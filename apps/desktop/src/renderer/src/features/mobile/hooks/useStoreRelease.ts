import { useState } from 'react'
import { useConnectorList } from '@renderer/queries/connectors'
import { openInBrowser } from '@renderer/queries/mobile'
import { useChatLink } from '@renderer/features/artifacts/hooks/useChatLink'
import { useUi } from '@renderer/stores/ui'

/**
 * Publish to stores for a mobile app: whether the Expo connector is ready, adding it, the
 * store sign-up pages, and asking the AI to build or release.
 */
export function useStoreRelease(projectId: string): {
  open: boolean
  setOpen: (open: boolean) => void
  expoReady: boolean
  connectExpo: () => void
  openStore: (url: string) => void
  ask: (prompt: string) => void
} {
  const [open, setOpen] = useState(false)
  const expo = useConnectorList(projectId)?.find((c) => c.id === 'expo')
  const { openConnectors, chatHidden, toggleChat } = useUi()
  const { setDraft, setTarget } = useChatLink(projectId)
  return {
    open,
    setOpen,
    expoReady: !!expo?.added && expo.secretsMissing.length === 0,
    connectExpo: () => {
      setOpen(false)
      openConnectors('expo')
    },
    openStore: openInBrowser,
    ask: (prompt) => {
      setOpen(false)
      setTarget(projectId, 'site')
      if (chatHidden) toggleChat()
      setDraft(prompt)
    }
  }
}
