import { Button } from '@renderer/components/ui/button'
import { Checkbox } from '@renderer/components/ui/checkbox'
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

const ROWS = [{ title: 'The frame itself' }, { title: 'The phone version', note: 'Goes with it' }]

/** Build this, drawn like the app's dialog: what the AI gets, and what it should do. */
export function ArtBuildDialog(): React.JSX.Element {
  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-(--overlay)">
      <div
        className="flex w-[560px] flex-col gap-[14px] rounded-[16px] border border-line bg-ink-2 p-[22px] text-[14px] text-paper shadow-(--shadow-dialog)"
        data-tour="build-dialog"
      >
        <div>
          <div className={TITLE}>Build this</div>
          <p className={SUBTITLE}>“Hero · Bold” goes into your site as real pages.</p>
        </div>
        <div>
          <div className={LABEL}>What the AI gets</div>
          <div className={LIST}>
            {ROWS.map((r) => (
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
            <span className={BODY}>{ART.buildAsk}</span>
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
