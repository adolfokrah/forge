import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { useUi } from '@renderer/stores/ui'
import { useProjects } from '@renderer/stores/projects'
import { useModels } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'
import { useOpenFolder } from '@renderer/queries/projects'
import { useChat } from '@renderer/stores/chat'
import { cn } from '@renderer/lib/cn'
import { COMPUTER, FILE_MANAGER, OS_NAME } from '../../lib/osWords'

interface Command {
  id: string
  icon: string
  /** "Area: Action", like VS Code. */
  label: string
  keys?: string[]
  run: () => void
}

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

/** The commands that make sense right now (home or a project). */
function useCommands(): Command[] {
  const ui = useUi()
  const currentId = useProjects((s) => s.currentId)
  const { mutateAsync: openFolder } = useOpenFolder()
  const select = useModels((s) => s.select)
  const { options } = useModelOptions()
  const newChat = useChat((s) => s.newChat)
  const inProject = ui.page === 'project' && !!currentId

  return useMemo(() => {
    const list: Command[] = [
      {
        id: 'new',
        icon: 'add',
        label: 'Project: New Project…',
        keys: ['⌘', 'N'],
        run: () => ui.go('home')
      },
      {
        id: 'updates',
        icon: 'sync',
        label: 'Forge: Check for Updates',
        run: () => window.dispatchEvent(new Event('forge:check-updates'))
      },
      {
        id: 'open',
        icon: 'folder-opened',
        label: `Project: Open from This ${COMPUTER}…`,
        keys: ['⌘', 'O'],
        run: async () => {
          if (await openFolder().catch(() => null)) ui.go('project')
        }
      }
    ]
    if (inProject) {
      const pid = currentId!
      list.push(
        {
          id: 'rename',
          icon: 'edit',
          label: 'Project: Rename…',
          run: () => ui.startProjectAction('rename')
        },
        {
          id: 'reveal',
          icon: 'folder',
          label: `Project: Show in ${FILE_MANAGER}`,
          run: () => void window.forge.projects.reveal(pid)
        },
        {
          id: 'remove',
          icon: 'close',
          label: 'Project: Remove from Forge…',
          run: () => ui.startProjectAction('remove')
        },
        {
          id: 'trash',
          icon: 'trash',
          label: 'Project: Move to Trash…',
          run: () => ui.startProjectAction('trash')
        },
        {
          id: 'chat',
          icon: 'comment-discussion',
          label: 'Chat: New Chat',
          keys: ['⌘', 'L'],
          run: () => void newChat(pid)
        },
        {
          id: 'preview',
          icon: 'browser',
          label: 'View: Preview',
          run: () => ui.showTab('preview')
        },
        { id: 'code', icon: 'code', label: 'View: Code', run: () => ui.showTab('code') },
        {
          id: 'history',
          icon: 'history',
          label: 'View: History',
          run: () => ui.showTab('history')
        },
        {
          id: 'browser',
          icon: 'link-external',
          label: 'Preview: Open in Browser',
          run: () => void window.forge.preview.openInBrowser(pid)
        },
        {
          id: 'connectors',
          icon: 'plug',
          label: 'Connectors: Browse…',
          run: () => ui.openConnectors()
        },
        {
          id: 'settings',
          icon: 'settings-gear',
          label: 'Project: Settings (Secrets, Skills, Notes, Permissions)',
          run: ui.openSettings
        },
        {
          id: 'toggle-chat',
          icon: 'layout-sidebar-left',
          label: 'View: Toggle Chat',
          run: ui.toggleChat
        },
        { id: 'toggle-logs', icon: 'layout-panel', label: 'View: Toggle Logs', run: ui.toggleLogs },
        {
          id: 'billing',
          icon: 'credit-card',
          label: 'Hosting: Plans & Billing',
          run: () => ui.openBilling('plan')
        },
        {
          id: 'usage',
          icon: 'graph',
          label: 'Hosting: Usage This Month',
          run: () => ui.openBilling('usage')
        },
        {
          id: 'invoices',
          icon: 'file-text',
          label: 'Hosting: Invoices',
          run: () => ui.openBilling('invoices')
        }
      )
    }
    for (const m of options ?? [])
      if (m.available)
        list.push({
          id: `model:${m.id}`,
          icon: 'sparkle',
          label: `AI Model: Switch to ${m.label}`,
          run: () => select(m.id)
        })
    list.push(
      {
        id: 'theme-toggle',
        icon: 'color-mode',
        label: 'Preferences: Toggle Light/Dark Theme',
        run: () => ui.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
      },
      {
        id: 'theme-dark',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Dark Modern',
        run: () => ui.setTheme('dark')
      },
      {
        id: 'theme-light',
        icon: 'color-mode',
        label: 'Preferences: Color Theme: Light Modern',
        run: () => ui.setTheme('light')
      },
      {
        id: 'theme-system',
        icon: 'color-mode',
        label: `Preferences: Color Theme: Match ${OS_NAME}`,
        run: () => ui.setTheme('system')
      },
      { id: 'home', icon: 'home', label: 'Go: Home (All Projects)', run: () => ui.go('home') }
    )
    return list
  }, [ui, currentId, inProject, openFolder, options, select, newChat])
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
