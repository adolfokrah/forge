import { DownloadSimple, Layout } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { STUDIO_SELECTED } from '../../lib/studio-classes'
import { StudioPanel } from './StudioPanel'

/** The editor's Compositions panel: the video's one composition, selected. */
export function StudioCompositions({
  thumb
}: {
  /** The composition's first frame, drawn 64 wide. */
  thumb: React.ReactNode
}): React.JSX.Element {
  return (
    <StudioPanel
      Glyph={Layout}
      title="Compositions"
      others={['Assets']}
      className="w-[176px] shrink-0"
    >
      <div
        className={cn(
          'flex items-center gap-2 border-l-2 border-[#2f71e3] px-2 py-1.5',
          STUDIO_SELECTED
        )}
      >
        <span className="overflow-hidden rounded-[3px]">{thumb}</span>
        <span className="min-w-0 flex-1 text-[11.5px] leading-[1.35]">
          <span className="flex items-center gap-1">
            <b className="font-medium text-paper">index</b>
            <span className="rounded-[3px] bg-ink-3 px-1 text-[9px] font-semibold text-text-muted">
              ROOT
            </span>
          </span>
          <small className="block truncate text-[10.5px] text-text-faint">index.html</small>
        </span>
        <DownloadSimple className="size-3.5 text-text-faint" />
      </div>
    </StudioPanel>
  )
}
