import { ArrowUp, ChevronDown, Folder, Plus } from 'lucide-react'
import logo from '@renderer/assets/logo.png'
import claudeTile from '@renderer/assets/tiles/claude-code-tile.svg?url'
import { STARTERS } from '@renderer/features/home/lib/starters'
import { cn } from '@renderer/lib/cn'
import { TypedText } from '../app/TypedText'

/** Home, as the app shows it: "Good to see you" with the prompt being typed. */
export function HomeScreen({
  text,
  focused
}: {
  text: string
  focused: boolean
}): React.JSX.Element {
  return (
    <main className="relative flex flex-1 flex-col items-center bg-ink bg-[radial-gradient(ellipse_50%_35%_at_50%_62%,color-mix(in_srgb,var(--paper)_4%,transparent),transparent_70%)] px-12 pt-[70px]">
      <div className="absolute inset-x-0 top-0 flex h-[42px] items-center justify-end px-[14px] text-[13px] text-text-faint">
        Opus 5.5 · your Claude plan
      </div>
      <img src={logo} alt="" className="mb-[22px] size-14" />
      <h1 className="mb-7 max-w-[16ch] text-center text-[44px] leading-[1.05] font-normal tracking-[-0.04em]">
        Good to see you, <span className="text-text-dim">what do you want to build today?</span>
      </h1>
      <div
        className={cn(
          'w-full max-w-[640px] rounded-[16px] border border-line-strong bg-ink-2 px-[14px] pt-4 pb-2.5 shadow-[0_-20px_40px_-20px_var(--shade)]',
          focused && 'border-text-faint'
        )}
        data-tour="home-prompt"
      >
        <TypedText
          className="min-h-[52px] px-0.5 pb-7 text-[16px] leading-[1.6] whitespace-pre-wrap text-paper"
          text={text}
          focused={focused}
          placeholder="A website for my bakery in Osu, with the menu and opening hours…"
        />
        <div className="flex items-center gap-1 text-[13.5px] text-text-muted">
          <span className="grid size-7 place-items-center text-text-faint">
            <Plus className="size-3.5" strokeWidth={1.6} />
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 px-2">
            <Folder className="size-3.5" strokeWidth={1.6} /> New project
            <ChevronDown className="size-2.5 text-text-faint" />
          </span>
          <span className="mx-0.5 h-4 w-px bg-line" />
          <span className="inline-flex h-7 items-center gap-1.5 px-2">
            <img src={claudeTile} alt="" className="size-3.5 rounded-[4px]" />
            Opus 5.5 <span className="text-text-faint">· High</span>
            <ChevronDown className="size-2.5 text-text-faint" />
          </span>
          <span className="flex-1" />
          <span
            className={cn(
              'grid size-7 place-items-center rounded-full bg-paper text-ink',
              !text && 'opacity-40'
            )}
            data-tour="home-send"
          >
            <ArrowUp className="size-[15px]" strokeWidth={2} />
          </span>
        </div>
      </div>
      <div className="mt-[14px] flex max-w-[640px] flex-wrap justify-center gap-1.5">
        {STARTERS.map(([label]) => (
          <span
            key={label}
            className="rounded-full border border-line px-3 py-[5px] text-[13.5px] text-text-muted"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="mt-[34px] w-full max-w-[640px]">
        <div className="px-1 pb-2 text-[12.5px] font-medium text-text-faint">Recent</div>
        <div className="flex items-center gap-3 rounded-[10px] px-3 py-2.5">
          <i className="grid size-7 place-items-center rounded-[7px] bg-text-muted text-[13px] font-semibold text-ink not-italic">
            P
          </i>
          <span className="flex-1 leading-[1.6]">
            <b className="block font-medium">Portfolio</b>
            <small className="font-mono text-[12.5px] text-text-faint">
              ~/Forge Projects/portfolio
            </small>
          </span>
          <span className="text-[13px] text-text-faint">2d ago</span>
        </div>
      </div>
    </main>
  )
}
