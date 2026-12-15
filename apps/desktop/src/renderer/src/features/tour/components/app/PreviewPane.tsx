import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Monitor,
  Pencil,
  RotateCw,
  Smartphone
} from 'lucide-react'
import { cn } from '@renderer/lib/cn'

/** A site tab: its address bar and the site, scrolled down by `scroll` pixels. */
export function PreviewPane({
  scroll,
  picking = false,
  overlay,
  children
}: {
  scroll: number
  /** Annotate is on. */
  picking?: boolean
  /** Drawn over the page, like Annotate's bar. */
  overlay?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <div className="flex items-center gap-2.5 px-2.5 pb-2 text-text-faint">
        <ArrowLeft className="size-[15px]" strokeWidth={1.6} />
        <ArrowRight className="size-[15px]" strokeWidth={1.6} />
        <RotateCw className="size-[15px]" strokeWidth={1.6} />
        <div className="flex h-7 flex-1 items-center gap-2 rounded-[7px] border border-line bg-ink px-2.5 text-text-muted">
          <b className="font-normal text-paper">localhost</b> /
        </div>
        <span
          data-tour="pick-tool"
          className={cn(
            'inline-flex h-[26px] items-center gap-1.5 rounded-[7px] border border-line px-[9px] text-[12px] text-paper',
            picking && 'border-transparent bg-paper text-ink'
          )}
        >
          <Pencil className="size-[13px]" strokeWidth={1.6} /> Annotate
        </span>
        <span className="inline-flex gap-0.5 rounded-[7px] border border-line bg-ink p-0.5">
          <span className="grid h-[22px] w-6 place-items-center rounded-[5px]">
            <Smartphone className="size-3.5" strokeWidth={1.6} />
          </span>
          <span className="grid h-[22px] w-6 place-items-center rounded-[5px] bg-ink-3 text-paper">
            <Monitor className="size-3.5" strokeWidth={1.6} />
          </span>
        </span>
        <span className="grid size-7 place-items-center rounded-[7px] border border-line">
          <ExternalLink className="size-3.5" strokeWidth={1.6} />
        </span>
      </div>
      <div
        className="tour-preview-stage relative mx-2 mb-2 flex min-h-0 flex-1 overflow-hidden rounded-[10px] border border-line bg-ink"
        data-tour="preview"
      >
        <div className="site-frame tour-site-frame w-full">
          <div style={{ transform: `translateY(${-scroll}px)` }}>{children}</div>
        </div>
        {overlay}
      </div>
    </>
  )
}
