import type { StyleVar } from '../types'

/** A style variable's name (without its --) and what it's for. */
export function StyleVarName({ v }: { v: StyleVar }): React.JSX.Element {
  return (
    <span className="flex min-w-0 flex-1 flex-col text-[12px] text-paper">
      <span className="truncate font-mono text-[11.5px]">{v.name.replace(/^--/, '')}</span>
      {v.note && <small className="truncate text-[11px] text-text-faint">{v.note}</small>}
    </span>
  )
}
