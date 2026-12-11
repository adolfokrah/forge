import type { ArtifactFrame } from '@shared/models'
import type { DropOn } from '../types'

/** A frame as a drop target for the Images and Components panels' drags. */
export function useFrameDrop({
  framePoint,
  dragOver,
  setDropOn,
  dropComponent,
  dropAsset
}: {
  framePoint: (f: ArtifactFrame, e: { clientX: number; clientY: number }) => [number, number]
  dragOver: (f: ArtifactFrame, at: [number, number], time: number, component?: boolean) => void
  setDropOn: (d: DropOn | null) => void
  dropComponent: (
    c: { name: string; title: string },
    f: ArtifactFrame,
    at: [number, number]
  ) => Promise<void>
  dropAsset: (
    a: { path: string; url: string },
    f: ArtifactFrame,
    at: [number, number]
  ) => Promise<void>
}): {
  onFrameDragOver: (f: ArtifactFrame, e: React.DragEvent) => void
  onFrameDragLeave: (e: React.DragEvent) => void
  onFrameDrop: (f: ArtifactFrame, e: React.DragEvent) => void
} {
  const onFrameDragOver = (f: ArtifactFrame, e: React.DragEvent): void => {
    const types = e.dataTransfer.types
    if (
      !types.includes('application/x-forge-asset') &&
      !types.includes('application/x-forge-component')
    )
      return
    e.preventDefault()
    dragOver(f, framePoint(f, e), e.timeStamp, types.includes('application/x-forge-component'))
  }
  const onFrameDragLeave = (e: React.DragEvent): void => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropOn(null)
  }
  const onFrameDrop = (f: ArtifactFrame, e: React.DragEvent): void => {
    const comp = e.dataTransfer.getData('application/x-forge-component')
    if (comp) {
      e.preventDefault()
      return void dropComponent(JSON.parse(comp), f, framePoint(f, e))
    }
    const raw = e.dataTransfer.getData('application/x-forge-asset')
    if (!raw) return
    e.preventDefault()
    void dropAsset(JSON.parse(raw), f, framePoint(f, e))
  }
  return { onFrameDragOver, onFrameDragLeave, onFrameDrop }
}
