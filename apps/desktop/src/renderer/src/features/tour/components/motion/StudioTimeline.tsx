import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Cursor,
  Diamond,
  Eye,
  LinkSimple,
  Magnet,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Rows,
  TextT
} from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import {
  STUDIO_CLIP,
  STUDIO_CLIP_HEAD,
  STUDIO_KEYFRAME,
  STUDIO_LANE,
  STUDIO_TOOL_ON,
  STUDIO_TRACK_HEAD
} from '../../lib/studio-classes'
import { studioTime } from '../../lib/studio-time'
import { StudioPanel } from './StudioPanel'

/** The editor's Timeline panel: its tools, the ruler, the title track's clips and the playhead. */
export function StudioTimeline({
  v,
  scenes,
  length
}: {
  v: number
  /** The video's scenes: when each starts, and its title. */
  scenes: readonly { at: number; title: string }[]
  /** The video's length (seconds). */
  length: number
}): React.JSX.Element {
  const at = (s: number): string => `${(s / length) * 100}%`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => Math.round(k * length))
  return (
    <StudioPanel Glyph={Rows} title="Timeline" className="h-[236px] shrink-0">
      <div className="flex h-8 shrink-0 items-center gap-1 px-2 text-text-faint">
        <ArrowCounterClockwise className="size-3.5" />
        <ArrowClockwise className="size-3.5" />
        <Cursor className="ml-1 size-3.5" weight="fill" />
        {[LinkSimple, Magnet].map((G, i) => (
          <span
            key={i}
            className={cn('grid size-6 place-items-center rounded-[5px]', STUDIO_TOOL_ON)}
          >
            <G className="size-3.5" />
          </span>
        ))}
        <Diamond className="size-3.5" />
        <TextT className="size-3.5" />
        <span className="flex-1" />
        <MagnifyingGlassMinus className="size-3.5" />
        <span className="relative h-px w-14 bg-line">
          <span className="absolute top-1/2 left-[55%] size-2.5 -translate-y-1/2 rounded-full bg-paper" />
        </span>
        <MagnifyingGlassPlus className="size-3.5" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="w-[96px] shrink-0">
          <div className="h-6" />
          <div
            className={cn(
              'flex h-[74px] items-start gap-1.5 px-2 pt-2 text-[11.5px] text-paper',
              STUDIO_TRACK_HEAD
            )}
          >
            <Diamond className="mt-0.5 size-3 text-text-muted" />
            <b className="flex-1 font-medium">Title</b>
            <Eye className="size-3 text-text-faint" />
          </div>
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="relative h-6 font-mono text-[9.5px] text-text-faint">
            {ticks.map((s) => (
              <span key={s} className="absolute top-1.5" style={{ left: at(s) }}>
                {studioTime(s)}
              </span>
            ))}
          </div>
          <div className={cn('relative h-[74px]', STUDIO_LANE)}>
            {scenes.map((s, i) => {
              const end = scenes[i + 1]?.at ?? length
              return (
                <span
                  key={s.title}
                  className={cn(
                    'absolute top-1 h-[38px] overflow-hidden rounded-[4px] border border-black/40',
                    STUDIO_CLIP
                  )}
                  style={{ left: at(s.at), width: `calc(${at(end - s.at)} - 2px)` }}
                >
                  <span
                    className={cn('block px-1.5 text-[9px] font-bold text-paper', STUDIO_CLIP_HEAD)}
                  >
                    Title
                  </span>
                  <b className="block truncate px-1.5 pt-0.5 text-[11px] font-bold text-paper">
                    {s.title}
                  </b>
                </span>
              )
            })}
            {scenes.map((s) => (
              <span
                key={s.at}
                className={cn('absolute bottom-3 size-2 rotate-45', STUDIO_KEYFRAME)}
                style={{ left: `calc(${at(s.at + 0.6)})` }}
              />
            ))}
          </div>
          <div className="mt-1 grid h-7 place-items-center border border-dashed border-line text-[10.5px] text-text-faint">
            Drop media here
          </div>
          <span className="absolute top-0 bottom-0 w-px bg-[#2f71e3]" style={{ left: at(v) }}>
            <span className="absolute -top-0.5 -left-[3px] size-[7px] rotate-45 bg-[#2f71e3]" />
          </span>
        </div>
      </div>
    </StudioPanel>
  )
}
