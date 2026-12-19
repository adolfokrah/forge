import { CaretDown, GithubLogo, Globe, Layout, Plus, TerminalWindow, X } from '@phosphor-icons/react'
import { useState } from 'react'
import type { MockTab } from '../../content/app-mock'
import { CARD, ICON_BUTTON, PANE_BUTTON, PANE_OUTLINE, PANE_SOLID } from './classes'
import { MockBoard } from './MockBoard'
import { MockPreview } from './MockPreview'

const TABS: { id: MockTab; label: string; icon: typeof Layout }[] = [
  { id: 'design', label: 'Design', icon: Layout },
  { id: 'preview', label: 'Strada', icon: Globe }
]

/** The pane beside the chat, like the app's: Design and the site's tab, Save and Publish. */
export function MockPane({
  tab,
  setTab,
  onBuild,
  onAsk
}: {
  tab: MockTab
  setTab: (tab: MockTab) => void
  onBuild: (frame: string) => void
  onAsk: (frame: string) => void
}): React.JSX.Element {
  const [pubOpen, setPubOpen] = useState(false)
  const [published, setPublished] = useState(false)

  return (
    <main className={`${CARD} relative flex min-h-0 min-w-0 flex-1 flex-col`}>
      <div className="flex h-[42px] flex-none items-center gap-2 px-2.5" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id)
              setPubOpen(false)
            }}
            className={`flex h-[30px] items-center gap-[7px] rounded-[8px] pr-2 pl-2.5 text-[13.5px] ${tab === t.id ? 'bg-(--am-ink-3) text-(--am-paper) shadow-[inset_0_0_0_1px_var(--am-line-strong)]' : 'text-(--am-muted) hover:text-(--am-paper)'}`}
          >
            <t.icon className="size-[14px]" />
            {t.label}
            <X className={`ml-1 size-3 text-(--am-faint) ${tab === t.id ? '' : 'invisible'}`} />
          </button>
        ))}
        <span className={ICON_BUTTON}><Plus /></span>
        <span className="flex-1" />
        <span className={ICON_BUTTON}><TerminalWindow /></span>
        <span className={`${PANE_BUTTON} ${PANE_OUTLINE}`}>
          <GithubLogo /> Save <CaretDown className="size-[10px]! text-(--am-faint)" />
        </span>
        <button type="button" aria-expanded={pubOpen} onClick={() => setPubOpen(!pubOpen)} className={`${PANE_BUTTON} ${PANE_SOLID}`}>
          <Globe /> Publish
        </button>
      </div>

      {pubOpen && (
        <div className="absolute top-11 right-2.5 z-20 w-[280px] rounded-xl border border-(--am-line) bg-(--am-card) p-3.5 shadow-[0_10px_30px_-10px_#000]">
          <b className="font-medium">Publish Strada</b>
          <div className="mt-2 mb-2.5 flex items-center gap-2 rounded-[8px] border border-(--am-line) bg-(--am-ink) px-2.5 py-2 text-[13px] text-(--am-muted)">
            {published && <span className="size-1.5 rounded-full bg-[#3fb950]" />}
            strada.forge-app.site
          </div>
          <button type="button" onClick={() => setPublished(true)} className="h-8 w-full rounded-[8px] bg-(--am-paper) text-[13.5px] font-medium text-(--am-ink)">
            {published ? 'Published' : 'Publish'}
          </button>
          <small className="mt-2 block text-[12px] text-(--am-faint)">Free Forge address. Your own domain with Hosting Pro.</small>
        </div>
      )}

      {tab === 'design' ? <MockBoard onBuild={onBuild} onAsk={onAsk} /> : <MockPreview />}
    </main>
  )
}
