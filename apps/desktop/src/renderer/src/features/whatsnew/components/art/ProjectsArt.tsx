import { Rows, SquaresFour } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { useCycle } from '../../hooks/useCycle'

const PROJECTS = [
  { name: 'Bakery website', path: '~/Forge/bakery', chip: 'Live', hue: '#e0a458' },
  { name: 'Strada shop', path: '~/Forge/strada', chip: 'Live', hue: '#5b8def' },
  { name: 'Launch video', path: '~/Forge/launch', chip: 'Motion', hue: '#c15bd6' },
  { name: 'Habit tracker', path: '~/Forge/habits', chip: 'Mobile app', hue: '#3fb58a' },
  { name: 'Notes', path: '~/Forge/notes', chip: 'Desktop app', hue: '#e0605b' },
  { name: 'Portfolio', path: '~/Forge/portfolio', chip: 'Local', hue: '#8a8f98' }
]

function Tile({ hue }: { hue: string }): React.JSX.Element {
  return (
    <span
      className="grid size-[34px] shrink-0 place-items-center rounded-[9px] border border-line"
      style={{ background: `${hue}26` }}
    >
      <i className="size-[12px] rounded-[4px]" style={{ background: hue }} />
    </span>
  )
}

function Chip({ label }: { label: string }): React.JSX.Element {
  const live = label === 'Live'
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[11px] font-medium',
        live ? 'bg-[#1f7a4d] text-white' : 'bg-ink-3 text-text-muted'
      )}
    >
      {label}
    </span>
  )
}

/** The Projects page switching between its grid and its list. */
export function ProjectsArt(): React.JSX.Element {
  const on = useCycle(2, 2400)
  const list = on === 1
  return (
    <div className="flex h-[400px] w-[640px] flex-col gap-4 rounded-[14px] border border-line bg-ink-2 p-5">
      <div className="flex items-center justify-between">
        <span className="text-[22px] tracking-[-0.02em] text-paper">Projects</span>
        <span className="flex gap-0.5 rounded-[9px] border border-line bg-strip p-[2px]">
          <span
            className={cn(
              'grid size-7 place-items-center rounded-[7px] transition-colors duration-300',
              !list ? 'bg-strip-on text-paper' : 'text-text-faint'
            )}
          >
            <SquaresFour className="size-[15px]" />
          </span>
          <span
            className={cn(
              'grid size-7 place-items-center rounded-[7px] transition-colors duration-300',
              list ? 'bg-strip-on text-paper' : 'text-text-faint'
            )}
          >
            <Rows className="size-[15px]" />
          </span>
        </span>
      </div>
      {list ? (
        <div className="animate-in overflow-hidden rounded-[12px] border border-line fade-in-0 duration-300">
          {PROJECTS.map((p) => (
            <div
              key={p.name}
              className="flex items-center gap-3 border-t border-line px-3.5 py-[7px] first:border-t-0"
            >
              <Tile hue={p.hue} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] text-paper">{p.name}</span>
                <span className="block truncate font-mono text-[11px] text-text-faint">
                  {p.path}
                </span>
              </span>
              <Chip label={p.chip} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid animate-in grid-cols-3 gap-3 fade-in-0 duration-300">
          {PROJECTS.map((p) => (
            <div
              key={p.name}
              className="flex flex-col gap-3 rounded-[12px] border border-line bg-ink p-3.5"
            >
              <span className="flex items-start justify-between">
                <Tile hue={p.hue} />
                <Chip label={p.chip} />
              </span>
              <span>
                <span className="block truncate text-[13.5px] text-paper">{p.name}</span>
                <span className="block truncate font-mono text-[11px] text-text-faint">
                  {p.path}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
