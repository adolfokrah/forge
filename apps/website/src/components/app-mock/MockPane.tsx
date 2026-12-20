import { Globe, Layout, Plus, TerminalWindow, X } from '@phosphor-icons/react'
import type { StradaShop } from '../../hooks/useStradaShop'
import type { MockTab } from '../../content/app-mock'
import { CARD, ICON_BUTTON } from './classes'
import { MockBoard } from './MockBoard'
import { MockPreview } from './MockPreview'
import { MockPublishMenu } from './MockPublishMenu'
import { MockSaveMenu } from './MockSaveMenu'

const TABS: { id: MockTab; label: string; icon: typeof Layout }[] = [
  { id: 'design', label: 'Design', icon: Layout },
  { id: 'preview', label: 'Strada', icon: Globe }
]

/** The pane beside the chat, like the app's: Design and the site's tab, Save and Publish. */
export function MockPane({
  tab,
  setTab,
  shop,
  onBuild,
  onAsk
}: {
  shop: StradaShop
  tab: MockTab
  setTab: (tab: MockTab) => void
  onBuild: (frame: string) => void
  onAsk: (frame: string) => void
}): React.JSX.Element {
  return (
    <main
      className={`${CARD} relative flex min-h-0 min-w-0 flex-1 flex-col overflow-visible! has-[[data-submenu]]:z-20`}
    >
      <div className="flex h-[42px] flex-none items-center gap-2 border-b border-(--am-line-soft) px-2.5">
        <div className="flex items-center gap-2" role="tablist" aria-label="Open tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex h-[30px] items-center gap-[7px] rounded-[8px] pr-2 pl-2.5 text-[13.5px] ${tab === t.id ? 'bg-(--am-ink-3) text-(--am-paper) shadow-[inset_0_0_0_1px_var(--am-line-strong)]' : 'text-(--am-muted) hover:text-(--am-paper)'}`}
            >
              <t.icon className="size-[14px]" />
              {t.label}
              <X className={`ml-1 size-3 text-(--am-faint) ${tab === t.id ? '' : 'invisible'}`} />
            </button>
          ))}
        </div>
        <span className={ICON_BUTTON}>
          <Plus />
        </span>
        <span className="flex-1" />
        <span className={ICON_BUTTON}>
          <TerminalWindow />
        </span>
        <MockSaveMenu />
        <MockPublishMenu />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {tab === 'design' ? <MockBoard onBuild={onBuild} onAsk={onAsk} /> : <MockPreview shop={shop} />}
      </div>
    </main>
  )
}
