import type { BuildAs } from '@shared/models'
import { X as XIcon } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Checkbox } from '@renderer/components/ui/checkbox'
import { BuildAsPicker } from '@renderer/features/artifacts/components/BuildAsPicker'
import { cn } from '@renderer/lib/cn'
import {
  BODY,
  CHECK,
  LABEL,
  LIST,
  LIST_ROW,
  PRIMARY,
  ROW_NOTE,
  SECONDARY,
  SUBTITLE,
  TEXTAREA,
  TITLE
} from '@renderer/lib/dialog-classes'
import { ART } from '../../lib/artifacts-scene'
import { NOOP } from '../../lib/noop'

const ONE_FRAME = [
  { title: 'The frame itself' },
  { title: 'The phone version', note: 'Goes with it' }
]

/**
 * Build this, drawn like the app's dialog: what the frames become (the app's own picker),
 * what the AI gets, and what it should do.
 */
export function ArtBuildDialog({
  subtitle = 'Home · Hero · Bold',
  rows = ONE_FRAME,
  as = 'site',
  choices = ['site', 'video'],
  ask = ART.buildAsk
}: {
  /** The page and what's built ("Home · Hero · Bold", "4 frames"). */
  subtitle?: string
  /** What the AI gets. */
  rows?: { title: string; note?: string }[]
  /** What it's built as, and the choices offered. */
  as?: BuildAs
  choices?: BuildAs[]
  /** What the AI is asked to do with it. */
  ask?: string
}): React.JSX.Element {
  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-(--overlay)">
      <div
        className="flex w-[560px] flex-col gap-[14px] rounded-[16px] border border-line bg-ink-2 p-[22px] text-[14px] text-paper shadow-(--shadow-dialog)"
        data-tour="build-dialog"
      >
        <div className="flex gap-3">
          <div className="flex-1">
            <div className={TITLE}>Build this</div>
            <p className={cn(SUBTITLE, 'm-0')}>{subtitle}</p>
          </div>
          <XIcon className="size-3.5 text-text-faint" />
        </div>
        <div data-tour="build-as">
          <BuildAsPicker as={as} choices={choices} disabled={false} onPick={NOOP} />
        </div>
        <div>
          <div className={LABEL}>What the AI gets</div>
          <div className={LIST}>
            {rows.map((r) => (
              <div key={r.title} className={cn(LIST_ROW, 'flex items-center')}>
                <Checkbox className={CHECK} checked disabled tabIndex={-1} />
                <span className="min-w-0 flex-1">
                  {r.title}
                  {r.note && <small className={ROW_NOTE}>{r.note}</small>}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className={LABEL}>What should the AI do with it?</div>
          <div className={cn(TEXTAREA, 'border')}>
            <span className={BODY}>{ask}</span>
          </div>
        </div>
        <div className="mt-1 flex items-center justify-end gap-2 border-t border-line pt-3.5">
          <Button variant="outline" size="sm" tabIndex={-1} className={SECONDARY}>
            Cancel
          </Button>
          <Button size="sm" tabIndex={-1} className={PRIMARY} data-tour="start-building">
            Start building
          </Button>
        </div>
      </div>
    </div>
  )
}
