import type { ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { versionTime } from '../lib/version-time'
import { VersionThumb } from './VersionThumb'

/** One version in the Versions list: a small picture and when it was saved; click it to show it. */
export function VersionRow({
  frame,
  base,
  at,
  n,
  on,
  latest,
  onShow
}: {
  frame: ArtifactFrame
  base: string
  at: number
  /** 1 is the oldest. */
  n: number
  /** The frame shows this one now. */
  on: boolean
  latest: boolean
  onShow: () => void
}): React.JSX.Element {
  return (
    <div
      data-testid="version-row"
      className={cn(
        'group flex gap-2.5 rounded-[9px] p-2 text-[13px]',
        on ? 'bg-ink-3' : 'cursor-pointer hover:bg-ink-hover'
      )}
      title={on ? 'What the frame shows now' : undefined}
      onClick={on ? undefined : onShow}
    >
      <VersionThumb frame={frame} base={base} at={at} width={48} height={32} />
      <div className="min-w-0">
        <b className="block font-medium">{on ? 'What the frame shows now' : `Version ${n}`}</b>
        <small className="block text-[12px] text-text-faint">
          {versionTime(at)}
          {latest ? ' · latest' : ''}
        </small>
        {!on && (
          <Button
            variant="outline"
            className="mt-[5px] hidden h-auto rounded-[6px] px-2 py-0.5 text-[12px] font-normal group-hover:inline-flex"
          >
            Show this version
          </Button>
        )}
      </div>
    </div>
  )
}
