import { ArrowUp, ChevronDown, Mic, Plus, ShieldCheck } from 'lucide-react'
import claudeTile from '@renderer/assets/tiles/claude-code-tile.svg?url'
import { cn } from '@renderer/lib/cn'
import { HERO_THUMB } from '../../lib/hero-thumb'
import { TypedText } from './TypedText'

/** The project's chat box, drawn like the app's: attach, model, permissions, talk and send. */
export function Composer({
  text,
  focused,
  attachment
}: {
  text: string
  focused: boolean
  /** A picked part of the page, shown as the attachment chip. */
  attachment: string | null
}): React.JSX.Element {
  return (
    <div className="shrink-0 px-3 pb-3">
      <div
        className={cn(
          'rounded-[16px] border border-line-strong bg-ink-2 px-3 pt-3 pb-2 shadow-[0_-20px_40px_-20px_var(--shade)]',
          focused && 'border-text-faint'
        )}
        data-tour="composer"
      >
        {attachment && (
          <div className="mb-2 flex">
            <span className="inline-flex items-center gap-2 rounded-[8px] border border-line bg-ink-3 py-1 pr-2.5 pl-1 text-[13px]">
              <img src={HERO_THUMB} alt="" className="h-6 w-8 rounded-[5px] object-cover" />
              {attachment}
            </span>
          </div>
        )}
        <TypedText
          className="min-h-[38px] px-0.5 pb-4 leading-[1.6] whitespace-pre-wrap text-paper"
          text={text}
          focused={focused}
          placeholder="Ask for a change, @ a frame, / for actions"
        />
        <div className="flex items-center gap-1 text-[13.5px] text-text-muted">
          <span className="grid size-7 place-items-center text-text-faint">
            <Plus className="size-3.5" strokeWidth={1.6} />
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 px-2">
            <img src={claudeTile} alt="" className="size-3.5 rounded-[4px]" />
            Opus 5.5 <span className="text-text-faint">· High</span>
            <ChevronDown className="size-2.5 text-text-faint" />
          </span>
          <span className="flex-1" />
          <span className="inline-flex h-7 items-center gap-1.5 px-2">
            <ShieldCheck className="size-3.5" strokeWidth={1.6} /> Auto
            <ChevronDown className="size-2.5 text-text-faint" />
          </span>
          <span className="mx-0.5 h-4 w-px bg-line" />
          <span className="grid size-7 place-items-center">
            <Mic className="size-3.5" strokeWidth={1.6} />
          </span>
          <span
            className={cn(
              'grid size-7 place-items-center rounded-full bg-paper text-ink',
              !text && 'opacity-40'
            )}
            data-tour="send"
          >
            <ArrowUp className="size-[15px]" strokeWidth={2} />
          </span>
        </div>
      </div>
    </div>
  )
}
