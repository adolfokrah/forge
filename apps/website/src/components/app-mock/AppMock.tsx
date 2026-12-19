import { useRef, useState } from 'react'
import { MOCK_CHATS } from '../../content/app-mock'
import type { MockView } from '../../content/app-mock-pages'
import { useMockChats } from '../../hooks/useMockChats'
import { useModelChoice } from '../../hooks/useModelChoice'
import { useWindowScale } from '../../hooks/useWindowScale'
import { CARD } from './classes'
import { MockChat } from './MockChat'
import { MockConnectors } from './MockConnectors'
import { MockPane } from './MockPane'
import { MockProjects } from './MockProjects'
import { MockSidebar } from './MockSidebar'

/** The window's size in the app's own pixels; it's shrunk to fit the page (only a little on phones). */
const WIDTH = 1280
const HEIGHT = 800
/** The device frame around the window (like a laptop's screen bezel), on each side. */
const BEZEL = 10

/**
 * The Forge app drawn in HTML for the homepage hero, like the desktop app: the Strada shop
 * with its chats, its pages on the Design board, and the working shop in its tab. Visitors
 * can click through it, switch tabs and models, and send messages. Nothing moves on its own.
 */
export function AppMock(): React.JSX.Element {
  const chats = useMockChats()
  const choice = useModelChoice()
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const fit = useWindowScale<HTMLDivElement>(WIDTH + BEZEL * 2 + 2)
  const [view, setView] = useState<MockView>('project')

  return (
    // On phones the window stays readable (75%) and its box scrolls sideways, edge to edge.
    <div
      ref={fit.ref}
      className="max-sm:-mx-10 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:-my-10 max-sm:px-5 max-sm:py-10 max-sm:[scrollbar-width:none]"
    >
      {/* The device frame: a dark bezel with a thin light rim, the window inside it. */}
      <div
        className="w-fit rounded-[26px] border border-white/15 bg-[#0c0c0d] shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_-30px_120px_-40px_rgb(255_255_255/0.25),0_40px_120px_-40px_#000]"
        style={{ padding: BEZEL, zoom: fit.scale }}
      >
      <div
        className="am flex overflow-hidden rounded-[16px] border border-[#2c2c30] bg-(--am-ink)"
        role="region"
        aria-label="Try Forge: a sample project, the Strada sneaker shop"
        style={{ width: WIDTH, height: HEIGHT }}
      >
        <MockSidebar
          view={view}
          setView={setView}
          current={chats.current}
          onOpen={(i) => {
            chats.openChat(i)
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
              ) : (
                <MockConnectors onBack={() => setView('project')} />
              )}
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 gap-2 p-2" hidden={view !== 'project'}>
          <div className={`${CARD} relative z-10 flex w-[424px] shrink-0 overflow-visible!`}>
            <MockChat
              title={MOCK_CHATS[chats.current].title}
              items={chats.items}
              choice={choice}
              draft={draft}
              setDraft={setDraft}
              input={input}
              onSend={(text) => chats.send(text, choice.model)}
              onOpen={chats.setTab}
            />
          </div>
          <MockPane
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
    </div>
  )
}
