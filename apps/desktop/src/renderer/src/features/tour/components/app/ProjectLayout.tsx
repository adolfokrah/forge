import { ChevronDown, Globe, Plus, X } from 'lucide-react'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { shownTabs } from '../../lib/demo-tabs'

/** A project: the chat column, and the pane with its browser-style tabs and the open tab. */
export function ProjectLayout({
  chat,
  tab,
  connectorsTab,
  children
}: {
  chat: React.ReactNode
  tab: 'preview' | 'artifacts' | 'connectors'
  /** The Connectors tab is open (it's closable, so it only shows when opened). */
  connectorsTab?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  const tabs = shownTabs(tab, !!connectorsTab)
  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex w-[424px] shrink-0">{chat}</div>
      <main className="flex min-w-0 flex-1 flex-col border-l border-line bg-ink-2">
        <div className="flex h-[42px] items-center gap-2 px-2.5">
          <div className="flex min-w-0 items-center gap-0.5 overflow-hidden">
            {tabs.map(({ id, label, Glyph }) => (
              <span
                key={id}
                data-tour={`tab-${id}`}
                className={cn(
                  'inline-flex h-[30px] max-w-[150px] shrink items-center gap-[7px] rounded-[8px] pr-2 pl-2.5 text-[12.5px] whitespace-nowrap text-text-muted',
                  tab === id && 'bg-ink-3 text-paper'
                )}
              >
                <Glyph className="size-3.5 shrink-0" strokeWidth={1.6} />
                <span className="truncate">{label}</span>
                {tab === id && <X className="size-3 shrink-0 text-text-faint" />}
              </span>
            ))}
            <span className="ml-0.5 grid size-7 place-items-center text-text-faint">
              <Plus className="size-3.5" strokeWidth={1.6} />
            </span>
          </div>
          <span className="flex-1" />
          <span className="inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-line px-2.5 text-[12.5px]">
            <Icon name="github" size={14} /> Save
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-paper px-2.5 text-[12.5px] font-medium text-ink">
            <Globe className="size-3.5" strokeWidth={1.6} /> Publish
            <ChevronDown className="size-2.5" />
          </span>
        </div>
        {tab === 'preview' ? (
          children
        ) : (
          <div className="relative mx-2 mb-2 flex min-h-0 flex-1 overflow-hidden rounded-[10px] border border-line bg-ink">
            {children}
          </div>
        )}
      </main>
    </div>
  )
}
