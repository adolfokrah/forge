import { useEffect, useMemo, useRef, useState } from 'react'
import { useCommands, type Command } from './commands'
import { Icon } from '@renderer/components/ui/Icon'
import { useUi } from '@renderer/stores/ui'
import { cn } from '@renderer/lib/cn'

const RECENT_KEY = 'forge.palette.recent'
const readRecent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

/** Letters of the query, matched in order; returns the label with matches highlighted. */
function highlight(label: string, query: string): React.ReactNode | null {
  if (!query) return label
  const lower = label.toLowerCase()
  const q = query.toLowerCase()
  const at = lower.indexOf(q)
  if (at >= 0)
    return (
      <>
        {label.slice(0, at)}
        <span className="hl">{label.slice(at, at + q.length)}</span>
        {label.slice(at + q.length)}
      </>
    )
  // Fuzzy: every query letter appears in order.
  let i = 0
  const parts: React.ReactNode[] = []
  for (let j = 0; j < label.length; j++) {
    if (i < q.length && lower[j] === q[i]) {
      parts.push(
        <span key={j} className="hl">
          {label[j]}
        </span>
      )
      i++
    } else parts.push(label[j])
  }
  return i === q.length ? parts : null
}

export function CommandPalette(): React.JSX.Element | null {
  const { palette, setPalette } = useUi()
  const commands = useCommands()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [recent, setRecent] = useState<string[]>(readRecent)
  const input = useRef<HTMLInputElement>(null)

  // Cmd+K or Cmd+Shift+P opens it, like VS Code; the shortcuts it lists work anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (key === 'k' || (e.shiftKey && key === 'p')) {
        e.preventDefault()
        setPalette(true)
        return
      }
      const hit = commands.find((c) => c.keys?.[1]?.toLowerCase() === key && !e.shiftKey)
      if (hit) {
        e.preventDefault()
        hit.run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setPalette, commands])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    // Whole-word and substring matches come before loose letter-by-letter ones.
    const rank = (label: string): number => {
      const l = label.toLowerCase()
      if (!q) return 0
      if (q.split(/\s+/).every((w) => l.includes(w))) return l.includes(q) ? 0 : 1
      return 2
    }
    const matched = commands
      .map((c) => ({ c, label: highlight(c.label, query.trim()), rank: rank(c.label) }))
      .filter((x) => x.label !== null || x.rank < 2)
      .map((x) => ({ ...x, label: x.label ?? x.c.label }))
      .sort((a, b) => a.rank - b.rank)
    const recentOnes = query
      ? []
      : recent
          .map((id) => matched.find((x) => x.c.id === id))
          .filter((x): x is NonNullable<typeof x> => !!x)
          .slice(0, 3)
    const rest = matched.filter((x) => !recentOnes.includes(x))
    return { recentOnes, rest, flat: [...recentOnes, ...rest] }
  }, [commands, query, recent])

  if (!palette) return null

  const close = (): void => {
    setPalette(false)
    setQuery('')
    setActive(0)
  }
  const run = (c: Command): void => {
    const next = [c.id, ...recent.filter((id) => id !== c.id)].slice(0, 10)
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // Remembering recent commands is a convenience only.
    }
    close()
    c.run()
  }
  const at = Math.min(active, Math.max(0, groups.flat.length - 1))

  const row = (x: (typeof groups.flat)[number], i: number): React.JSX.Element => (
    <div
      key={x.c.id}
      role="option"
      aria-selected={i === at}
      className={cn('row', i === at && 'selected')}
      ref={(el) => {
        if (i === at) el?.scrollIntoView({ block: 'nearest' })
      }}
      onMouseMove={() => setActive(i)}
      onMouseDown={(e) => {
        e.preventDefault()
        run(x.c)
      }}
    >
      <Icon name={x.c.icon} />
      <span className="palette-label">{x.label}</span>
      {x.c.keys && (
        <span className="kb">
          {x.c.keys.map((k) => (
            <span key={k} className="kbd">
              {k}
            </span>
          ))}
        </span>
      )}
    </div>
  )

  return (
    <div className="overlay open" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-label="Command palette">
        <div className="input-wrap">
          <input
            ref={input}
            className="input"
            autoFocus
            aria-label="Type a command"
            placeholder="Type a command"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') return close()
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                const n = groups.flat.length || 1
                setActive((a) => (Math.min(a, n - 1) + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
              }
              if (e.key === 'Enter' && groups.flat[at]) {
                e.preventDefault()
                run(groups.flat[at].c)
              }
            }}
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
