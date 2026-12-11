import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { onPreviewControl } from '@renderer/queries/preview'
import { stopAgent } from '@renderer/queries/agents'
import type { PreviewDevice } from '../types'

/**
 * The AI drives the preview (forge-browser): it asks to be shown, picks phone or
 * desktop, and says when it is acting so the person can follow or stop it.
 */
export function useAiPreviewControl(
  projectId: string,
  setDevice: (device: PreviewDevice) => void
): { aiBusy: boolean; stopAi: () => void } {
  const [aiBusy, setAiBusy] = useState(false)
  const aiUsedAt = useRef(0)
  useEffect(
    () =>
      onPreviewControl((c) => {
        if (c.projectId !== projectId) return
        if (c.action === 'show') useUi.getState().showTab('preview')
        else if (c.action === 'device') setDevice(c.device)
        else if (c.busy) {
          aiUsedAt.current = Date.now()
          setAiBusy(true)
        } else
          // Stays up briefly between actions, so the badge doesn't flicker.
          setTimeout(() => Date.now() - aiUsedAt.current > 2500 && setAiBusy(false), 3000)
      }),
    [projectId, setDevice]
  )
  const stopAi = (): void => stopAgent(projectId)
  return { aiBusy, stopAi }
}
