import { useRef, useState } from 'react'
import { MOCK_CHATS, chatPage } from '../../content/app-mock'
import type { MockView } from '../../content/app-mock-pages'
import { useMockChats } from '../../hooks/useMockChats'
import { useStradaShop } from '../../hooks/useStradaShop'
import { useModelChoice } from '../../hooks/useModelChoice'
import { useWindowScale } from '../../hooks/useWindowScale'
import { CARD } from './classes'
import { MockChat } from './MockChat'
import { MockConnectors } from './MockConnectors'
import { MockNeon } from './MockNeon'
import { MockPane } from './MockPane'
import { MockProjects } from './MockProjects'
import { MockSidebar } from './MockSidebar'

/** The window's size in the app's own pixels; it's shrunk to fit the page (only a little on phones). */
const WIDTH = 1680
const HEIGHT = 1000

/**
 * The Forge app drawn in HTML for the homepage hero, like the desktop app: the Strada shop
 * with its chats, its pages on the Design board, and the working shop in its tab. Visitors
 * can click through it, switch tabs and models, and send messages. Nothing moves on its own.
 */
export function AppMock(): React.JSX.Element {
  const chats = useMockChats()
  const choice = useModelChoice(chats.current)
  // The shop is kept here, so a chat's card can open the page it shows, not just the tab.
  const shop = useStradaShop()
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const fit = useWindowScale<HTMLDivElement>(WIDTH)
  const [view, setView] = useState<MockView>('project')

  return (
    // On phones the window stays readable (75%) and its box scrolls sideways, edge to edge.
    <div
      ref={fit.ref}
      className="max-sm:-mx-5 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:-my-10 max-sm:px-5 max-sm:py-10 max-sm:[scrollbar-width:none]"
    >
      <div
        className="am am-font flex overflow-hidden rounded-[14px] border border-[#2c2c30] bg-(--am-window) shadow-[0_-1px_0_rgb(255_255_255/0.25),0_-30px_120px_-40px_rgb(255_255_255/0.25),0_40px_120px_-40px_#000]"
        role="region"
        aria-label="Try Forge: a sample project, the Strada sneaker shop"
        style={{ width: WIDTH, height: HEIGHT, zoom: fit.scale }}
      >
        <MockSidebar
          view={view}
          setView={setView}
          current={chats.current}
          tiles={choice.tiles}
          models={choice.models}
          onOpen={(i) => {
            chats.openChat(i)
            // A chat about a page of the shop opens the preview on that page.
            if (MOCK_CHATS[i].tab === 'preview') shop.go(chatPage(MOCK_CHATS[i]))
            setView('project')
          }}
        />
        {view !== 'project' && (
          <div className="flex min-w-0 flex-1 p-2">
            <div className={`${CARD} flex min-w-0 flex-1`}>
              {view === 'projects' ? (
                <div className="min-w-0 flex-1">
                  <MockProjects onOpen={() => setView('project')} />
                </div>
              ) : view === 'neon' ? (
                <MockNeon onBack={() => setView('project')} />
              ) : (
                <MockConnectors onBack={() => setView('project')} />
              )}
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 gap-2 p-2" hidden={view !== 'project'}>
          <div className={`${CARD} relative z-10 flex w-[460px] shrink-0 overflow-visible!`}>
            <MockChat
              title={MOCK_CHATS[chats.current].title}
              items={chats.items}
              choice={choice}
              draft={draft}
              setDraft={setDraft}
              input={input}
              onSend={(text) => chats.send(text, choice.model)}
              onOpen={(tab, page) => {
                chats.setTab(tab)
                if (tab === 'preview' && page) shop.go(page)
              }}
            />
          </div>
          <MockPane
            shop={shop}
            tab={chats.tab}
            setTab={chats.setTab}
            onBuild={(frame) => chats.send(`${frame === 'Site style' ? 'Apply' : 'Build'} “${frame}” ${frame === 'Site style' ? 'to' : 'into'} the website.`, choice.model, 1)}
            onAsk={(frame) => {
              setDraft(`@${frame} `)
              input.current?.focus()
            }}
          />
        </div>
      </div>
    </div>
  )
}
