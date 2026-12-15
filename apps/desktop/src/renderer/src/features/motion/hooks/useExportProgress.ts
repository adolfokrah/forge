import { useCallback } from 'react'
import type { MotionExport } from '@shared/models'
import { useMotionExportProgress } from '@renderer/queries/motion'
import { useMotionExports } from '@renderer/stores/motion'

/** Keeps the project's export progress in the store while Motion is open (the popover reads it). */
export function useExportProgress(projectId: string): void {
  const setExport = useMotionExports((s) => s.setExport)
  useMotionExportProgress(
    projectId,
    useCallback((s: MotionExport) => setExport(projectId, s), [projectId, setExport])
  )
}
