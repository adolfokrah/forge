import { useEffect, useState } from 'react'
import { useArtifacts } from '@renderer/queries/artifacts'
import { newFrameCount, shouldMarkFramesSeen, type Tab } from '../lib/project-tabs'

/** Artifacts' badge: frames the AI sketched since the person last looked at the board. */
export function useArtifactsBadge(
  projectId: string,
  tab: Tab
): { frameCount: number | undefined; newFrames: number } {
  const frameCount = useArtifacts(projectId)?.frames.length
  const [framesSeen, setFramesSeen] = useState<number | null>(null)
  useEffect(() => {
    if (frameCount === undefined) return
    if (shouldMarkFramesSeen(frameCount, framesSeen, tab)) {
      const t = setTimeout(() => setFramesSeen(frameCount), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frameCount, framesSeen, tab])
  return { frameCount, newFrames: newFrameCount(frameCount, framesSeen) }
}
