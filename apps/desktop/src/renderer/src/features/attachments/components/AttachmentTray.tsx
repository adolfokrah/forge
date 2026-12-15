import { Info, Warning as TriangleAlert } from '@phosphor-icons/react'
import type { Draft } from '../types'
import { AttachmentChip } from './AttachmentChip'

/** The chips above the text box (.chips4), and a note when something can't be attached. */
export function AttachmentTray({
  drafts,
  error,
  onRemove
}: {
  drafts: Draft[]
  error: string | null
  onRemove?: (id: string) => void
}): React.JSX.Element | null {
  if (!drafts.length && !error) return null
  const figmaLink = drafts.some((d) => d.kind === 'link' && d.figma)
  return (
    <div className="mb-[10px] flex w-full flex-col gap-[8px]">
      {drafts.length > 0 && (
        <div className="flex flex-wrap gap-[6px]">
          {drafts.map((d) => (
            <AttachmentChip key={d.id} draft={d} onRemove={onRemove} />
          ))}
        </div>
      )}
      {figmaLink && (
        <div className="flex items-start gap-[6px] text-[12.5px] font-normal text-text-faint">
          <Info className="mt-px size-3 flex-none" /> Forge can&apos;t open Figma links. In Figma
          choose File, Save local copy, then drop the .fig file here.
        </div>
      )}
      {error && (
        <div className="flex items-start gap-[6px] text-[12.5px] font-normal text-destructive">
          <TriangleAlert className="mt-px size-3 flex-none" /> {error}
        </div>
      )}
    </div>
  )
}
