import { useCommands } from './commands'
import type { Match } from './types'
import { usePaletteShortcuts } from './hooks/usePaletteShortcuts'
import { usePaletteList } from './hooks/usePaletteList'
import { PaletteRow } from './components/PaletteRow'

/** The command palette (⌘K): search every command and run one. */
export function CommandPalette(): React.JSX.Element | null {
  const commands = useCommands()
  usePaletteShortcuts(commands)
  const { palette, query, changeQuery, groups, at, setActive, close, run, onInputKey } =
    usePaletteList(commands)

  if (!palette) return null

  const row = (x: Match, i: number): React.JSX.Element => (
    <PaletteRow
      key={x.c.id}
      match={x}
      selected={i === at}
      onHover={() => setActive(i)}
      onRun={() => run(x.c)}
    />
  )

  return (
    <div className="overlay open" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-label="Command palette">
        <div className="input-wrap">
          <input
            className="input"
            autoFocus
            aria-label="Type a command"
            placeholder="Type a command"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            onKeyDown={onInputKey}
          />
        </div>
        <div className="list" role="listbox">
          {groups.recentOnes.length > 0 && (
            <div className="group-label">
              <span>recently used</span>
            </div>
          )}
          {groups.recentOnes.map(row)}
          {groups.recentOnes.length > 0 && groups.rest.length > 0 && (
            <div className="group-label">
              <span>other commands</span>
            </div>
          )}
          {groups.rest.map((x, i) => row(x, i + groups.recentOnes.length))}
          {!groups.flat.length && <div className="palette-empty">No matching commands</div>}
        </div>
      </div>
    </div>
  )
}
